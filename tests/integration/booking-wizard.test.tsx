import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BookingWizard } from "@/features/booking/components/booking-wizard";

const jsonRes = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const SERVICE = {
  id: "svc-1",
  name: "Corte Navalhado",
  description: "Acabamento preciso.",
  price: "75.00",
  duration_minutes: 45,
};

const BARBER = {
  id: "bar-1",
  full_name: "Marcos Silva",
  services: [SERVICE],
};

const BARBER_OTHER = {
  id: "bar-2",
  full_name: "Lucas Costa",
  services: [],
};

function mockBookingFetch(options: {
  authenticated: boolean;
  onCreate?: (body: unknown) => Response;
  onAvailability?: () => Response;
}) {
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

      if (url.pathname === "/api/auth/session") {
        return jsonRes(
          options.authenticated
            ? {
                authenticated: true,
                user: {
                  id: "u-1",
                  email: "c@barberflow.app",
                  full_name: "Cliente",
                  phone: null,
                },
              }
            : { authenticated: false, user: null },
        );
      }
      if (url.pathname === "/api/proxy/api/v1/companies/barberflow/barbers/") {
        return jsonRes([BARBER_OTHER, BARBER]);
      }
      if (
        url.pathname ===
        "/api/proxy/api/v1/companies/barberflow/barbers/bar-1/services/"
      ) {
        return jsonRes([SERVICE]);
      }
      if (
        url.pathname ===
        "/api/proxy/api/v1/companies/barberflow/scheduling/availability/"
      ) {
        return options.onAvailability
          ? options.onAvailability()
          : jsonRes([{ start_time: "14:00:00", end_time: "14:45:00" }]);
      }
      if (
        method === "POST" &&
        url.pathname === "/api/proxy/api/v1/companies/barberflow/appointments/"
      ) {
        const body =
          input instanceof Request
            ? await input.clone().json()
            : init?.body
              ? JSON.parse(String(init.body))
              : undefined;
        return options.onCreate ? options.onCreate(body) : jsonRes({}, 201);
      }
      throw new Error(`Unhandled fetch: ${method} ${url.pathname}`);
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

afterEach(() => vi.restoreAllMocks());

describe("BookingWizard", () => {
  it("guides anonymous user through selection and links to /login?next= preserving params", async () => {
    mockBookingFetch({ authenticated: false });

    renderWithQuery(
      <BookingWizard companySlug="barberflow" initialDate="2026-12-30" />,
    );

    fireEvent.click(await screen.findByText("Marcos Silva"));
    fireEvent.click(await screen.findByText("Corte Navalhado"));
    fireEvent.click(await screen.findByRole("button", { name: "14:00" }));

    const loginLink = await screen.findByRole("link", {
      name: /Entrar para confirmar/i,
    });
    const href = loginLink.getAttribute("href") ?? "";
    expect(href).toContain("/login?next=");
    expect(decodeURIComponent(href)).toContain(
      "/barberflow/book?barber=bar-1&service=svc-1&date=2026-12-30&time=14%3A00%3A00",
    );
  });

  it("creates appointment for authenticated user and shows confirmation summary", async () => {
    let createdPayload: unknown = null;
    mockBookingFetch({
      authenticated: true,
      onCreate: (body) => {
        createdPayload = body;
        return jsonRes(
          {
            id: "apt-1",
            company_slug: "barberflow",
            service: "svc-1",
            service_name: "Corte Navalhado",
            barber: "bar-1",
            barber_name: "Marcos Silva",
            appointment_date: "2026-12-30",
            start_time: "14:00:00",
            end_time: "14:45:00",
            status: "confirmed",
            notes: "Degradê baixo",
            cancelled_at: null,
            completed_at: null,
            created_at: "2026-12-30T10:00:00Z",
            updated_at: "2026-12-30T10:00:00Z",
          },
          201,
        );
      },
    });

    renderWithQuery(
      <BookingWizard
        companySlug="barberflow"
        initialBarberId="bar-1"
        initialServiceId="svc-1"
        initialDate="2026-12-30"
        initialTime="14:00:00"
      />,
    );

    const notesInput = await screen.findByLabelText(/Observações/i);
    fireEvent.change(notesInput, { target: { value: "Degradê baixo" } });
    fireEvent.click(
      screen.getByRole("button", { name: /Confirmar agendamento/i }),
    );

    expect(
      await screen.findByText("Agendamento confirmado"),
    ).toBeInTheDocument();
    expect(createdPayload).toEqual({
      barber_id: "bar-1",
      service_id: "svc-1",
      appointment_date: "2026-12-30",
      start_time: "14:00:00",
      notes: "Degradê baixo",
    });
  });

  it("handles 409 conflict and refetches availability on Recarregar horários", async () => {
    let availabilityCalls = 0;
    mockBookingFetch({
      authenticated: true,
      onAvailability: () => {
        availabilityCalls += 1;
        return jsonRes(
          availabilityCalls === 1
            ? [{ start_time: "14:00:00", end_time: "14:45:00" }]
            : [{ start_time: "15:00:00", end_time: "15:45:00" }],
        );
      },
      onCreate: () => jsonRes({ error: { code: "conflict" } }, 409),
    });

    renderWithQuery(
      <BookingWizard
        companySlug="barberflow"
        initialBarberId="bar-1"
        initialServiceId="svc-1"
        initialDate="2026-12-30"
        initialTime="14:00:00"
      />,
    );

    fireEvent.click(
      await screen.findByRole("button", { name: /Confirmar agendamento/i }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Este horário acabou de ser ocupado",
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Recarregar horários/i }),
    );
    await waitFor(() => expect(availabilityCalls).toBe(2));
    expect(
      await screen.findByRole("button", { name: "15:00" }),
    ).toBeInTheDocument();
  });

  it("highlights compatible barbers when initialServiceId is preselected", async () => {
    mockBookingFetch({ authenticated: false });

    renderWithQuery(
      <BookingWizard
        companySlug="barberflow"
        initialServiceId="svc-1"
        initialDate="2026-12-30"
      />,
    );

    expect(
      await screen.findByText("Atende o serviço escolhido"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Não realiza o serviço selecionado"),
    ).toBeInTheDocument();
  });

  it("warns and disables confirm when preselected slot is no longer available", async () => {
    mockBookingFetch({ authenticated: true });

    renderWithQuery(
      <BookingWizard
        companySlug="barberflow"
        initialBarberId="bar-1"
        initialServiceId="svc-1"
        initialDate="2026-12-30"
        initialTime="10:00:00"
      />,
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "O horário selecionado não está mais disponível",
    );
    expect(
      screen.getByRole("button", { name: /Confirmar agendamento/i }),
    ).toBeDisabled();
  });
});
