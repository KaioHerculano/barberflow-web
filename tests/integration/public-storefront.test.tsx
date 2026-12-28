import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StorefrontView } from "@/features/catalog/components/storefront-view";

const jsonRes = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

function mockFetchRoutes(routes: Record<string, () => Response>) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = new URL(
      input instanceof Request ? input.url : String(input),
      "http://localhost:3000",
    );
    const handler = routes[url.pathname];
    if (!handler) throw new Error(`Unhandled fetch: ${url.pathname}`);
    return handler();
  });
}

function renderWithQuery(ui: ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}

afterEach(() => vi.restoreAllMocks());

describe("Public StorefrontView", () => {
  it("renders services in BRL, barbers with service badges, and sorted working hours", async () => {
    mockFetchRoutes({
      "/api/proxy/api/v1/companies/fenix-barber/services/": () =>
        jsonRes([
          {
            id: "svc-1",
            name: "Corte Navalhado",
            description: "Acabamento na navalha.",
            price: "75.00",
            duration_minutes: 45,
          },
        ]),
      "/api/proxy/api/v1/companies/fenix-barber/barbers/": () =>
        jsonRes([
          {
            id: "bar-1",
            full_name: "Marcos Silva",
            services: [
              {
                id: "svc-1",
                name: "Corte Navalhado",
                description: "Acabamento na navalha.",
                price: "75.00",
                duration_minutes: 45,
              },
            ],
          },
        ]),
      "/api/proxy/api/v1/companies/fenix-barber/working-hours/": () =>
        jsonRes([
          {
            id: "wh-2",
            weekday: 5,
            start_time: "09:00:00",
            end_time: "17:00:00",
          },
          {
            id: "wh-1",
            weekday: 0,
            start_time: "09:00:00",
            end_time: "19:00:00",
          },
        ]),
    });

    renderWithQuery(<StorefrontView companySlug="fenix-barber" />);

    expect(
      await screen.findByRole("heading", { name: "Fenix Barber" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/R\$\s*75,00/)).toBeInTheDocument();
    expect(screen.getByText("45 min")).toBeInTheDocument();
    expect(screen.getByText("Marcos Silva")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Agendar com Marcos Silva/i }),
    ).toHaveAttribute("href", "/fenix-barber/book?barber=bar-1");
    expect(screen.getByText("Segunda-feira")).toBeInTheDocument();
    expect(screen.getByText("09:00 – 19:00")).toBeInTheDocument();
    expect(screen.getByText("Sábado")).toBeInTheDocument();
  });

  it("renders safe 404 state when barbershop does not exist", async () => {
    mockFetchRoutes({
      "/api/proxy/api/v1/companies/inexistente/services/": () =>
        jsonRes(
          { error: { code: "not_found", message: "Company table miss" } },
          404,
        ),
      "/api/proxy/api/v1/companies/inexistente/barbers/": () =>
        jsonRes({ error: { code: "not_found" } }, 404),
      "/api/proxy/api/v1/companies/inexistente/working-hours/": () =>
        jsonRes({ error: { code: "not_found" } }, 404),
    });

    renderWithQuery(<StorefrontView companySlug="inexistente" />);

    expect(
      await screen.findByText("Barbearia não encontrada"),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Company table miss/)).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Voltar para o início/i }),
    ).toHaveAttribute("href", "/");
  });

  it("renders empty states when catalog has no services, barbers or hours", async () => {
    mockFetchRoutes({
      "/api/proxy/api/v1/companies/nova-barber/services/": () => jsonRes([]),
      "/api/proxy/api/v1/companies/nova-barber/barbers/": () => jsonRes([]),
      "/api/proxy/api/v1/companies/nova-barber/working-hours/": () =>
        jsonRes([]),
    });

    renderWithQuery(<StorefrontView companySlug="nova-barber" />);

    expect(
      await screen.findByText("Nenhum serviço disponível no momento."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Nenhum barbeiro disponível no momento."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Horários ainda não configurados."),
    ).toBeInTheDocument();
  });
});
