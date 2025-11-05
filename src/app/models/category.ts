export interface Category {
  _id: string;
  name: string;
  description: string;
  active: boolean;
  events?: string[]; 
}

export interface CategoriesResponse {
  success: boolean;
  data: Category[];
  pagination: {
    current: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export interface CategoryResponse {
  success: boolean;
  data: Category;
}