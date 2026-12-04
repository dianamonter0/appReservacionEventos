export interface ApiResponse<T> {
  message: string;
  statusCode: number;
  error: boolean;
  data: T;
}

export interface Pagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface Page<T> {
  items: T[];
  pagination: Pagination;
}

export type ValidationErrors = Record<string, string[]>;
