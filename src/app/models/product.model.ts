export type ProductStatus = 'active' | 'draft';

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  images: string[];
  stock: number;
  tags: string[];
  rating: number;
  featured: boolean;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProductPayload {
  name: string;
  price: number;
  category: string;
  description: string;
  images: string[];
  stock: number;
  tags: string[];
  featured: boolean;
  status: ProductStatus;
}
