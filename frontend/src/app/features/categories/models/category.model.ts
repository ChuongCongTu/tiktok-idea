export interface Category {
  id: number;
  name: string;
  color?: string;
  createdAt: string;
}

export interface CategoryRequest {
  name: string;
  color?: string;
}
