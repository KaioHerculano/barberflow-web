import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CustomerRegisterForm } from "@/features/auth/components/customer-register-form";
import { LoginForm } from "@/features/auth/components/login-form";
import { OwnerRegisterForm } from "@/features/auth/components/owner-register-form";

const mockPush = vi.fn();
const mockRefresh = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, refresh: mockRefresh }),
}));

type Handler = (req: {
  headers: Headers;
  json: () => Promise<unknown>;
}) => Response | Promise<Response>;
const jsonRes = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

function mockFetchRoutes(routes: Record<string, Handler>) {
  return vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async (input, init) => {
      const url = new URL(
        input instanceof Request ? input.url : String(input),
        "http://localhost:3000",
      );
      const method = (
        input instanceof Request ? input.method : (init?.method ?? "GET")
      ).toUpperCase();
      const headers = new Headers(
        input instanceof Request ? input.headers : init?.headers,
      );
      const handler = routes[`${method} ${url.pathname}`];
      if (!handler)
        throw new Error(`Unhandled fetch: ${method} ${url.pathname}`);
      return handler({
        headers,
        json: async () =>
          input instanceof Request
            ? input.clone().json()
            : init?.body
              ? JSON.parse(String(init.body))
              : undefined,
      });
    });
}

function renderWithQuery(ui: ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}

const fill = (label: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

beforeEach(() => {
  mockPush.mockReset();
  mockRefresh.mockReset();
});
afterEach(() => vi.restoreAllMocks());

describe("Auth user journeys", () => {
  it("logs in via BFF with CSRF header and redirects to nextPath", async () => {
    let csrf: string | null = null;
    let body: unknown = null;
    mockFetchRoutes({
      "POST /api/auth/login": async (req) => {
        csrf = req.headers.get("x-barberflow-csrf");
        body = await req.json();
        return jsonRes({ authenticated: true });
      },
      "GET /api/auth/session": () =>
        jsonRes({ authenticated: false, user: null }),
    });
    renderWithQuery(<LoginForm nextPath="/fenix/book" />);
    fill(/E-mail/i, "cliente@fenix.com");
    fill(/Senha/i, "SenhaSegura123");
    fireEvent.click(screen.getByRole("button", { name: /^Entrar$/i }));
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/fenix/book"));
    expect(csrf).toBe("1");
    expect(body).toEqual({
      email: "cliente@fenix.com",
      password: "SenhaSegura123",
    });
  });

  it("shows safe credential message on 401 login without leaking backend detail", async () => {
    mockFetchRoutes({
      "POST /api/auth/login": () =>
        jsonRes(
          {
            error: { code: "unauthorized", message: "No active account found" },
          },
          401,
        ),
    });
    renderWithQuery(<LoginForm nextPath="/profile" />);
    fill(/E-mail/i, "errado@fenix.com");
    fill(/Senha/i, "errada");
    fireEvent.click(screen.getByRole("button", { name: /^Entrar$/i }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("E-mail ou senha inválidos.");
    expect(alert).not.toHaveTextContent("No active account");
  });

  it("registers customer, highlights BFF 400 fieldErrors and handles 409 conflict", async () => {
    let stage: "400" | "409" | "201" = "400";
    mockFetchRoutes({
      "POST /api/proxy/api/v1/accounts/register/customer/": () =>
        stage === "400"
          ? jsonRes(
              {
                error: {
                  code: "validation_error",
                  fieldErrors: { email: "invalid" },
                },
              },
              400,
            )
          : stage === "409"
            ? jsonRes({ error: { code: "conflict" } }, 409)
            : jsonRes({ message: "ok" }, 201),
    });
    renderWithQuery(<CustomerRegisterForm />);
    fill(/Nome completo/i, "João Silva");
    fill(/E-mail/i, "joao@fenix.com");
    fill(/^Senha/i, "SenhaSegura123");
    fill(/Confirmar senha/i, "SenhaSegura123");
    fireEvent.click(screen.getByRole("button", { name: /Criar conta/i }));
    await waitFor(() =>
      expect(screen.getByLabelText(/E-mail/i)).toHaveAttribute(
        "aria-invalid",
        "true",
      ),
    );

    stage = "409";
    fireEvent.click(screen.getByRole("button", { name: /Criar conta/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Já existe uma conta cadastrada com este e-mail.",
    );

    stage = "201";
    fireEvent.click(screen.getByRole("button", { name: /Criar conta/i }));
    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith("/login?registered=1"),
    );
  });

  it("auto-fills owner slug, strips password_confirmation and submits registration", async () => {
    let payload: Record<string, unknown> | null = null;
    mockFetchRoutes({
      "POST /api/proxy/api/v1/accounts/register/owner/": async (req) => {
        payload = (await req.json()) as Record<string, unknown>;
        return jsonRes({ message: "ok" }, 201);
      },
    });
    renderWithQuery(<OwnerRegisterForm />);
    fill(/Nome da barbearia/i, "Barbearia Fênix");
    expect(screen.getByLabelText(/Identificador na URL/i)).toHaveValue(
      "barbearia-fenix",
    );
    fill(/Seu nome completo/i, "Carlos");
    fill(/E-mail/i, "carlos@fenix.com");
    fill(/^Senha/i, "SenhaSegura123");
    fill(/Confirmar senha/i, "SenhaSegura123");
    fireEvent.click(screen.getByRole("button", { name: /Criar barbearia/i }));
    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith("/login?registered=1"),
    );
    expect(payload).toEqual({
      company_name: "Barbearia Fênix",
      company_slug: "barbearia-fenix",
      full_name: "Carlos",
      email: "carlos@fenix.com",
      password: "SenhaSegura123",
    });
  });
});
