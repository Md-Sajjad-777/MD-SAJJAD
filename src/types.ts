export interface Category {
  id: number;
  name: string;
}

export interface MenuItem {
  id: number;
  category_id: number;
  category_name?: string;
  name: string;
  description: string;
  price: number;
  image_url?: string;
  available: number;
}

export interface Order {
  id: number;
  table_number: number;
  status: 'pending' | 'preparing' | 'served' | 'paid' | 'cancelled';
  total_price: number;
  created_at: string;
}

export interface OrderItem {
  menu_item_id: number;
  name: string;
  quantity: number;
  price: number;
}
