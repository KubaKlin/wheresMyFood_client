export type OrderStatus = 'IN_PROGRESS' | 'READY_TO_TAKE';

export interface Dish {
  id: number;
  name: string;
  price: number;
}

export interface OrderItem {
  id: number;
  dishId: number;
  quantity: number;
  dish?: Dish;
}

export interface PublicOrderStatusResponse {
  id: number;
  name?: string;
  status: OrderStatus;
  additionalInfo?: string;
  items: OrderItem[];
}
