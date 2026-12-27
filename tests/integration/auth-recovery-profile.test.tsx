import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppHeader } from "@/features/auth/components/app-header";
import { PasswordResetConfirmForm } from "@/features/auth/components/password-reset-confirm-form";
import { PasswordResetForm } from "@/features/auth/components/password-reset-form";
import { ProfileForm } from "@/features/auth/components/profile-form";
import { MarketingAuthActions } from "@/features/marketing/components/marketing-auth-actions";

const mockPush = vi.fn();
const mockRefresh = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, refresh: mockRefresh }),
}));

type Handler = (req: {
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
      const handler = routes[`${method} ${url.pathname}`];
      if (!handler)
        throw new Error(`Unhandled fetch: ${method} ${url.pathname}`);
      return handler({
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
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
});
afterEach(() => vi.restoreAllMocks());

describe("Password recovery, profile and AppHeader journeys", () => {
  it("submits password reset request and renders neutral confirmation alert", async () => {
    let sentBody: unknown = null;
    mockFetchRoutes({
      "POST /api/proxy/api/v1/accounts/password-reset/": async (req) => {
        sentBody = await req.json();
        return jsonRes({ message: "sent" });
      },
    });
    renderWithQuery(<PasswordResetForm />);
    fill(/E-mail da conta/i, "cliente@fenix.com");
    fireEvent.click(screen.getByRole("button", { name: /Enviar instruções/i }));
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Se existir uma conta associada a este e-mail",
    );
    expect(sentBody).toEqual({ email: "cliente@fenix.com" });
  });

  it("confirms password reset with prefilled tokens and highlights 400 fieldErrors", async () => {
    let stage: "400" | "200" = "400";
    mockFetchRoutes({
      "POST /api/proxy/api/v1/accounts/password-reset/confirm/": () =>
        stage === "400"
          ? jsonRes(
              {
                error: {
                  code: "validation_error",
                  fieldErrors: { new_password: "invalid" },
                },
              },
              400,
            )
          : jsonRes({ message: "confirmed" }),
    });
    renderWithQuery(
      <PasswordResetConfirmForm initialUid="uid123" initialToken="tok456" />,
    );
    fill(/^Nova senha/i, "NovaSenha123");
    fill(/Confirmar nova senha/i, "NovaSenha123");
    fireEvent.click(screen.getByRole("button", { name: /Redefinir senha/i }));
    await waitFor(() =>
      expect(screen.getByLabelText(/^Nova senha/i)).toHaveAttribute(
        "aria-invalid",
        "true",
      ),
    );

    stage = "200";
    fireEvent.click(screen.getByRole("button", { name: /Redefinir senha/i }));
    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith("/login?reset=1"),
    );
  });

  it("hydrates AppHeader and ProfileForm, updates profile and logs out", async () => {
    let patchBody: unknown = null;
    mockFetchRoutes({
      "GET /api/auth/session": () =>
        jsonRes({
          authenticated: true,
          user: {
            id: "u-1",
            email: "carlos@fenix.com",
            full_name: "Carlos Mendes",
            phone: "11999990000",
          },
        }),
      "PATCH /api/proxy/api/v1/accounts/me/": async (req) => {
        patchBody = await req.json();
        return jsonRes({
          id: "u-1",
          email: "carlos@fenix.com",
          full_name: "Carlos Atualizado",
          phone: null,
        });
      },
      "POST /api/auth/logout": () => jsonRes({ authenticated: false }),
    });

    renderWithQuery(
      <>
        <AppHeader />
        <ProfileForm />
      </>,
    );
    expect(await screen.findByText("Carlos Mendes")).toBeInTheDocument();
    fill(/Nome completo/i, "Carlos Atualizado");
    fill(/Telefone/i, "");
    fireEvent.click(screen.getByRole("button", { name: /Salvar alterações/i }));

    await waitFor(() =>
      expect(patchBody).toEqual({
        full_name: "Carlos Atualizado",
        phone: null,
      }),
    );

    fireEvent.click(screen.getByRole("button", { name: /Sair/i }));
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/login"));
  });

  it("shows Login/Criar Barbearia when anonymous and user/Sair when authenticated in MarketingAuthActions", async () => {
    mockFetchRoutes({
      "GET /api/auth/session": () =>
        jsonRes({ authenticated: false, user: null }),
    });
    const { unmount } = renderWithQuery(<MarketingAuthActions />);
    expect(await screen.findByRole("link", { name: /Login/i })).toHaveAttribute(
      "href",
      "/login",
    );
    expect(
      screen.getByRole("link", { name: /Criar Barbearia/i }),
    ).toHaveAttribute("href", "/register/owner");
    unmount();

    mockFetchRoutes({
      "GET /api/auth/session": () =>
        jsonRes({
          authenticated: true,
          user: {
            id: "u-1",
            email: "c@f.com",
            full_name: "Carlos Mendes",
            phone: null,
          },
        }),
      "POST /api/auth/logout": () => jsonRes({ authenticated: false }),
    });
    renderWithQuery(<MarketingAuthActions />);
    expect(
      await screen.findByRole("link", { name: /Carlos Mendes/i }),
    ).toHaveAttribute("href", "/profile");
    fireEvent.click(screen.getByRole("button", { name: /Sair/i }));
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/login"));
  });
});
