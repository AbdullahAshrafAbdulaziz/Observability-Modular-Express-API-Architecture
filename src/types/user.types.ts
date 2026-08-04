/** Shape of a user record held in the in-memory mock store. */
export interface User {
  id: string;
  name: string;
  email: string;
  /** ISO 8601 timestamp, e.g. "2026-08-04T10:15:30.000Z" */
  createdAt: string;
  /** ISO 8601 timestamp, e.g. "2026-08-04T10:15:30.000Z" */
  updatedAt: string;
}

/** Payload accepted by POST /api/users. */
export interface CreateUserDTO {
  name: string;
  email: string;
}

/** Payload accepted by PUT/PATCH /api/users/:id. */
export type UpdateUserDTO = Partial<CreateUserDTO>;
