// src/types.ts
export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  image?: string; // URL string
  description?: string;
}


export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface Todo {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}



export type SortOption = 'price-asc' | 'price-desc' | 'stock-asc' | 'stock-desc';