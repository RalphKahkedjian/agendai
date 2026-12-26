// Typed client for the FastAPI backend: one function per endpoint.
// The types mirror backend/app/models.py and the dicts returned by the routers.

export type BusinessCreate = {
  name: string;
  slug: string;
  phone: string;
  timezone: string;
};

export type Business = BusinessCreate & { id: number };

export type Service = {
  id: string;
  name: string;
  minutes: number;
  price: number;
};

/** Times are "HH:MM". */
export type DayHours = { open: string; close: string };

export const WEEKDAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export type Weekday = (typeof WEEKDAYS)[number];

/** `null` means closed that day. */
export type WeekHours = Record<Weekday, DayHours | null>;

export type BookingCreate = {
  /** YYYY-MM-DD */
  day: string;
  /** HH:MM */
  start: string;
  /** Service ID */
  service: string;
  customer_name: string;
  customer_phone: string;
};

export type Booking = {
  start: string;
  end: string;
  /** Service ID */
  service: string;
  minutes: number;
  customer_name: string;
  customer_phone: string;
  status: string;
};

export type ChatRequest = { chat_id?: string; message: string };

/** `reply` is null when the model ends its turn without any text. */
export type ChatResponse = { chat_id: string; reply: string | null };

/** Every failed call throws this. `status` is 0 when no response was received. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

/** FastAPI sends `detail` as a string, or as a list for validation errors. */
function readDetail(body: unknown): string | null {
  if (typeof body !== "object" || body === null || !("detail" in body)) {
    return null;
  }
  const { detail } = body;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item: { loc?: unknown[]; msg?: string }) => {
        const field = item.loc?.slice(1).join(".");
        return field ? `${field}: ${item.msg}` : item.msg;
      })
      .join("; ");
  }
  return null;
}

async function request<T>(
  path: string,
  { method = "GET", body }: { method?: string; body?: unknown } = {},
): Promise<T> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
  if (!baseUrl) {
    throw new ApiError(0, "NEXT_PUBLIC_API_URL is not set in web/.env.local.");
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers:
        body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      0,
      "Could not reach the server. Check your connection and try again.",
    );
  }

  if (response.status === 204) return undefined as T;

  const data: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    throw new ApiError(
      response.status,
      readDetail(data) ?? `The server returned an error (${response.status}).`,
    );
  }
  if (data === undefined) {
    throw new ApiError(response.status, "The server sent an invalid response.");
  }
  return data as T;
}

const segment = encodeURIComponent;

export function getHealth() {
  return request<{ status: string }>("/health");
}

export function createBusiness(data: BusinessCreate) {
  return request<Business>("/businesses", { method: "POST", body: data });
}

export function getBusiness(businessId: number) {
  return request<Business>(`/businesses/${businessId}`);
}

export function listServices(businessId: number) {
  return request<Service[]>(`/businesses/${businessId}/services`);
}

export function createService(businessId: number, data: Service) {
  return request<Service>(`/businesses/${businessId}/services`, {
    method: "POST",
    body: data,
  });
}

export function getHours(businessId: number) {
  return request<WeekHours>(`/businesses/${businessId}/hours`);
}

export function setHours(businessId: number, data: WeekHours) {
  return request<WeekHours>(`/businesses/${businessId}/hours`, {
    method: "PUT",
    body: data,
  });
}

export function listFreeSlots(
  businessId: number,
  day: string,
  serviceId: string,
) {
  const query = new URLSearchParams({ day, service: serviceId });
  return request<string[]>(`/businesses/${businessId}/slots?${query}`);
}

export function createBooking(businessId: number, data: BookingCreate) {
  return request<Booking & { day: string }>(
    `/businesses/${businessId}/bookings`,
    { method: "POST", body: data },
  );
}

export function listBookings(businessId: number, day: string) {
  const query = new URLSearchParams({ day });
  return request<Booking[]>(`/businesses/${businessId}/bookings?${query}`);
}

export function cancelBooking(businessId: number, day: string, start: string) {
  return request<void>(
    `/businesses/${businessId}/bookings/${segment(day)}/${segment(start)}`,
    { method: "DELETE" },
  );
}

export function sendChatMessage(slug: string, data: ChatRequest) {
  return request<ChatResponse>(`/chat/${segment(slug)}`, {
    method: "POST",
    body: data,
  });
}
