// Type definitions - moved from database.ts for reuse

export interface Order {
  id: string;
  items: OrderItem[];
  total: number;
  subtotal?: number;
  discount?: { percent: number; amount: number };
  status: 'pending' | 'processing' | 'preparing' | 'ready' | 'paid' | 'completed' | 'cancelled';
  paymentMethod?: 'cash' | 'card' | 'later';
  paymentStatus?: 'pending' | 'paid';
  customerName?: string;
  tableNumber?: string;
  tableId?: string;
  roomId?: string;
  roomNumber?: string;
  orderType?: 'table' | 'room' | 'takeaway';
  workerId?: string;
  workerName?: string;
  createdAt: string;
  timestamp?: number;
  restaurantId: string;
  source?: string;
  itemsCount?: number;
  updatedAt?: string;
  paidAt?: string;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  itemTotal?: number;
  emoji?: string;
  note?: string;
}

export interface ProductVariation {
  id: string;
  name: string;
  nameEn?: string;
  price: number;
  isDefault?: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface Product {
  id: string;
  name: string;
  nameEn?: string;
  description?: string;
  descriptionEn?: string;
  price: number;
  basePrice?: number;
  category: string;
  categoryId?: string;
  image?: string;
  imageUrl?: string;
  active: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  emoji?: string;
  sortOrder?: number;
  variations?: ProductVariation[];
  // Legacy fields
  sizes?: Record<string, { name: string; price: number }>;
  shishaTypes?: Record<string, { name: string; price: number; icon?: string }>;
  isShisha?: boolean;
}

export interface Category {
  id: string;
  name: string;
  nameEn?: string;
  icon?: string;
  emoji?: string;
  order: number;
  sortOrder?: number;
  active: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Worker {
  id: string;
  name: string;
  username: string;
  password: string;
  position: string;
  phone?: string;
  active: boolean;
  permissions?: 'full' | 'menu-only';
  role?: 'worker' | 'admin' | 'cashier' | 'staff';
  restaurantId: string;
}

export interface Restaurant {
  id: string;
  name: string;
  type: string;
  username: string;
  password: string;
  phone?: string;
  address?: string;
  status: string;
}

export interface Table {
  id: string;
  tableNumber: string;
  name?: string;
  area: 'داخلي' | 'VIP';
  status: 'available' | 'reserved' | 'occupied';
  activeOrderId?: string | null;
  activeOrder?: Order | null;
  reservedBy?: string;
  reservedAt?: string;
  updatedAt?: string;
  createdAt?: string;
}

export interface Room {
  id: string;
  roomNumber: string;
  name?: string;
  status: 'available' | 'reserved' | 'occupied';
  notes?: string;
  isActive: boolean;
  activeOrderId?: string | null;
  activeOrder?: Order | null;
  reservedBy?: string;
  reservedAt?: string;
  // Pricing
  priceType?: 'free' | 'fixed' | 'gender';
  hourlyRate?: number;
  malePrice?: number;
  femalePrice?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface DateRange {
  start: Date;
  end: Date;
}

export interface ProductVariation {
  id: string;
  name: string;
  nameEn?: string;
  price: number;
  isDefault?: boolean;
  isActive: boolean;
  sortOrder: number;
}

