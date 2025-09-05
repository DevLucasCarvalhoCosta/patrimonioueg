// Common, reusable backend contracts (DTOs) for requests and responses

export type Id = number;
export type ISODate = string; // e.g., '2025-09-04T12:34:56.000Z'

export type Perfil = 'admin' | 'local';

export interface ApiSuccess<T> {
  ok: true;
  data: T;
}

export interface ApiError {
  ok: false;
  error: string;
  details?: unknown;
  code?: string; // machine-readable error code, e.g. 'E_AUTH', 'E_VALIDATION'
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface ListQuery {
  page?: number; // default 1
  pageSize?: number; // default 20
  sort?: string; // e.g., 'nome:asc,createdAt:desc'
  q?: string; // free-text search
}

export interface HasTimestamps {
  data_criacao: ISODate | Date;
  data_atualizacao: ISODate | Date;
}
