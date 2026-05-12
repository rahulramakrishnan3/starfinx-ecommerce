export interface ApiError {
  message: string;
  status?: number;
}

export interface ApiListResponse<T> {
  data: T[];
  total: number;
}
