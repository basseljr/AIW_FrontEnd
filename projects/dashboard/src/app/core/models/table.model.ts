/**
 * Restaurant table domain models.
 *
 * Mirrors the backend contracts in
 * `Aiw.Application/Contracts/Restaurant/KdsDineInDtos.cs` and
 * `Aiw.Application/Contracts/Restaurant/KdsDineInCommands.cs`.
 *
 * The backend `Status` field is a free string. In practice the
 * runtime values are:
 *   - 'available' — table is free and bookable
 *   - 'occupied'  — currently seated / dine-in order open
 *   - 'reserved'  — held by an upcoming reservation
 *   - 'active'    — administrative default (backend command default)
 *   - 'inactive'  — soft-disabled by the operator
 */
export type RestaurantTableStatus =
  | 'available'
  | 'occupied'
  | 'reserved'
  | 'active'
  | 'inactive'
  | string;

/**
 * Item returned by `GET /api/v1/tables?branchId=…`.
 * Matches the C# `RestaurantTableListDto`.
 */
export interface RestaurantTable {
  id: string;
  branchId: string;
  /** Branch.NameEn — populated by the list endpoint join. */
  branchNameEn?: string;
  /** Human-readable table label (e.g. "Table 12" or "Patio A"). */
  label: string;
  qrCodeUrl: string | null;
  status: RestaurantTableStatus;
  sortOrder: number;
  capacity: number;
}

/**
 * Wrapper returned by `GET /api/v1/tables`.
 * Matches the C# `RestaurantTableListResultDto`.
 */
export interface RestaurantTableListResult {
  items: RestaurantTable[];
}

/**
 * Body for `POST /api/v1/tables`.
 * Matches `TablesController.CreateTableRequest`.
 */
export interface CreateTablePayload {
  branchId: string;
  label: string;
  sortOrder: number;
  capacity: number;
}

/**
 * Body for `PUT /api/v1/tables/{id}`.
 * Matches `TablesController.UpdateTableRequest`.
 */
export interface UpdateTablePayload {
  label: string;
  status: string;
  sortOrder: number;
  capacity: number;
}

/**
 * Single-table DTO returned by POST / PUT / GET-by-id / regenerate QR.
 * Matches the C# `RestaurantTableDto`.
 */
export interface RestaurantTableDetail {
  id: string;
  branchId: string;
  label: string;
  qrCodeUrl: string | null;
  status: RestaurantTableStatus;
  sortOrder: number;
  capacity: number;
}
