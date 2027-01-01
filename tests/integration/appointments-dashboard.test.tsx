import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AppointmentItem } from "@/features/appointments/api/appointments-api";
import { AppointmentDetailView } from "@/features/appointments/components/appointment-detail-view";
import { AppointmentsListView } from "@/features/appointments/components/appointments-list-view";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const jsonRes = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const readBody = (input: RequestInfo | URL, init?: RequestInit) =>
  input instanceof Request
    ? input.clone().json()
    : Promise.resolve(init?.body ? JSON.parse(String(init.body)) : undefined);

const reqInfo = (input: RequestInfo | URL, init?: RequestInit) => ({
  path: new URL(
    input instanceof Request ? input.url : String(input),
    "http://localhost:3000",
  ).pathname,
  method: (input instanceof Request
    ? input.method
    : (init?.method ?? "GET")
  ).toUpperCase(),
});

const makeApt = (over: Partial<AppointmentItem> = {}): AppointmentItem => ({
  id: "11111111-1111-1111-1111-111111111111",
  company_slug: "barberflow",
  service: "svc-1",
  service_name: "Corte Navalhado",
  barber: "bar-1",
  barber_name: "Marcos Silva",
  appointment_date: "2027-01-10",
  start_time: "14:00:00",
  end_time: "14:45:00",
  status: "confirmed",
  notes: "Degradê baixo",
  cancelled_at: null,
  completed_at: null,
  created_at: "2027-01-01T10:00:00Z",
  updated_at: "2027-01-01T10:00:00Z",
  ...over,
});

const renderQ = (ui: ReactElement) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
          },
        })
      }
    >
      {ui}
    </QueryClientProvider>,
  );

let origStorage: PropertyDescriptor | undefined;
beforeEach(() => {
  origStorage = Object.getOwnPropertyDescriptor(window, "localStorage");
  const m = new Map<string, string>();
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: {
      get length() {
        return m.size;
      },
      clear: () => m.clear(),
      getItem: (k: string) => m.get(k) ?? null,
      key: (i: number) => Array.from(m.keys())[i] ?? null,
      removeItem: (k: string) => void m.delete(k),
      setItem: (k: string, v: string) => void m.set(k, String(v)),
    },
  });
});

afterEach(() => {
  if (origStorage) Object.defineProperty(window, "localStorage", origStorage);
  vi.restoreAllMocks();
});

describe("AppointmentsListView", () => {
  it("segments upcoming/history, sorts, and lists recent companies", async () => {
    window.localStorage.setItem(
      "barberflow_recent_companies",
      '["studio-centro"]',
    );
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonRes([
        makeApt({
          id: "late",
          service_name: "Barba Completa",
          appointment_date: "2027-01-15",
          status: "pending",
        }),
        makeApt({
          id: "soon",
          service_name: "Corte Navalhado",
          appointment_date: "2027-01-10",
          status: "confirmed",
        }),
        makeApt({
          id: "old",
          service_name: "Corte Clássico",
          appointment_date: "2026-11-01",
          status: "completed",
        }),
        makeApt({
          id: "past",
          service_name: "Acabamento",
          appointment_date: "2026-12-20",
          status: "cancelled",
        }),
      ]),
    );
    renderQ(<AppointmentsListView companySlug="barberflow" />);
    const links = await screen.findAllByRole("link", { name: /Ver detalhes/i });
    expect(links[0]).toHaveTextContent("Corte Navalhado");
    expect(links[1]).toHaveTextContent("Barba Completa");
    expect(screen.getByRole("link", { name: "studio-centro" })).toHaveAttribute(
      "href",
      "/studio-centro/appointments",
    );
    fireEvent.click(screen.getByRole("tab", { name: /Histórico \(2\)/i }));
    const hist = screen.getAllByRole("link", { name: /Ver detalhes/i });
    expect(hist[0]).toHaveTextContent("Acabamento");
    expect(hist[1]).toHaveTextContent("Corte Clássico");
  });

  it("shows empty state CTA and safe 404 card", async () => {
    const spy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(jsonRes([]));
    const { unmount } = renderQ(
      <AppointmentsListView companySlug="barberflow" />,
    );
    expect(
      await screen.findByText("Nenhum agendamento próximo"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Agendar horário/i }),
    ).toHaveAttribute("href", "/barberflow/book");
    unmount();
    spy.mockResolvedValueOnce(
      jsonRes({ error: { code: "not_found", message: "raw backend" } }, 404),
    );
    renderQ(<AppointmentsListView companySlug="nao-existe" />);
    expect(
      await screen.findByText("Barbearia não encontrada"),
    ).toBeInTheDocument();
    expect(screen.queryByText("raw backend")).not.toBeInTheDocument();
  });
});

describe("AppointmentDetailView", () => {
  it("cancels appointment with empty PATCH body and updates status", async () => {
    let cur = makeApt();
    let body: unknown;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const { path, method } = reqInfo(input, init);
      if (method === "GET" && path.endsWith(`/${cur.id}/`)) return jsonRes(cur);
      if (method === "PATCH" && path.endsWith("/cancel/")) {
        body = await readBody(input, init);
        cur = makeApt({
          status: "cancelled",
          cancelled_at: "2027-01-02T12:00:00Z",
        });
        return jsonRes(cur);
      }
      throw new Error(`Unhandled: ${method} ${path}`);
    });
    renderQ(
      <AppointmentDetailView companySlug="barberflow" appointmentId={cur.id} />,
    );
    fireEvent.click(
      await screen.findByRole("button", { name: /Cancelar agendamento/i }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: /Confirmar cancelamento/i }),
    );
    expect(await screen.findByText("Cancelado")).toBeInTheDocument();
    expect(body).toEqual({});
    expect(
      screen.queryByRole("button", { name: /Reagendar/i }),
    ).not.toBeInTheDocument();
  });

  it("handles reschedule 409 conflict, reloads slots, and reschedules", async () => {
    let cur = makeApt();
    let avail = 0;
    let resched = 0;
    let payload: unknown = null;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const { path, method } = reqInfo(input, init);
      if (method === "GET" && path.endsWith(`/${cur.id}/`)) return jsonRes(cur);
      if (method === "GET" && path.endsWith("/scheduling/availability/")) {
        avail += 1;
        return jsonRes(
          avail === 1
            ? [
                { start_time: "14:00:00", end_time: "14:45:00" },
                { start_time: "15:00:00", end_time: "15:45:00" },
              ]
            : [{ start_time: "16:30:00", end_time: "17:15:00" }],
        );
      }
      if (method === "PATCH" && path.endsWith("/reschedule/")) {
        resched += 1;
        payload = await readBody(input, init);
        if (resched === 1) return jsonRes({ error: { code: "conflict" } }, 409);
        cur = makeApt({ start_time: "16:30:00", end_time: "17:15:00" });
        return jsonRes(cur);
      }
      throw new Error(`Unhandled: ${method} ${path}`);
    });
    renderQ(
      <AppointmentDetailView companySlug="barberflow" appointmentId={cur.id} />,
    );
    fireEvent.click(
      await screen.findByRole("button", { name: /^Reagendar$/i }),
    );
    fireEvent.click(await screen.findByRole("button", { name: "14:00" }));
    expect(
      screen.getByRole("button", { name: /Confirmar reagendamento/i }),
    ).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "15:00" }));
    fireEvent.click(
      screen.getByRole("button", { name: /Confirmar reagendamento/i }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Este horário acabou de ser ocupado",
    );
    fireEvent.click(
      screen.getByRole("button", { name: /Recarregar horários/i }),
    );
    await waitFor(() => expect(avail).toBe(2));
    fireEvent.click(await screen.findByRole("button", { name: "16:30" }));
    fireEvent.click(
      screen.getByRole("button", { name: /Confirmar reagendamento/i }),
    );
    await waitFor(() => expect(resched).toBe(2));
    expect(payload).toEqual({
      appointment_date: "2027-01-10",
      start_time: "16:30:00",
    });
    expect(await screen.findByText(/16:30 – 17:15/)).toBeInTheDocument();
  });
});
