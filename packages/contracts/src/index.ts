export const tripStatuses = ["requested", "accepted", "rejected", "courier_arriving", "picked_up", "in_transit", "near_destination", "delivered", "cancelled", "completed"] as const;
export type TripStatus = typeof tripStatuses[number];
export type GeographicPoint = { address: string; latitude: number; longitude: number };
export type ApiError = { error: { code: string; message: string; details?: unknown } };
