// Mock data store - in-memory database
// This replaces Firebase Realtime Database with local mock data

import {
  Order,
  OrderItem,
  Product,
  Category,
  Worker,
  Table,
  Room,
  Restaurant,
} from './types';

// In-memory data stores
let ordersStore: Record<string, Order> = {};
let productsStore: Record<string, Product> = {};
let categoriesStore: Record<string, Category> = {};
let workersStore: Record<string, Worker> = {};
let tablesStore: Record<string, Table> = {};
let roomsStore: Record<string, Room> = {};
let restaurantsStore: Record<string, Restaurant> = {};
let sessionsStore: Record<string, any> = {};
let invoicesStore: Record<string, any> = {};
let stockMovementsStore: Record<string, any> = {};
let dailyClosingsStore: Record<string, any> = {};

// Initialize with sample data
export function initializeMockData() {
  // Sample Categories
  const cat1: Category = {
    id: 'cat1',
    name: 'مشروبات ساخنة',
    nameEn: 'Hot Drinks',
    emoji: '☕',
    order: 1,
    sortOrder: 1,
    active: true,
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  const cat2: Category = {
    id: 'cat2',
    name: 'مشروبات باردة',
    nameEn: 'Cold Drinks',
    emoji: '🧊',
    order: 2,
    sortOrder: 2,
    active: true,
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  const cat3: Category = {
    id: 'cat3',
    name: 'وجبات خفيفة',
    nameEn: 'Snacks',
    emoji: '🍰',
    order: 3,
    sortOrder: 3,
    active: true,
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  categoriesStore = {
    cat1,
    cat2,
    cat3,
  };

  // Sample Products
  const prod1: Product = {
    id: 'prod1',
    name: 'قهوة تركية',
    nameEn: 'Turkish Coffee',
    price: 1.5,
    basePrice: 1.5,
    category: 'cat1',
    categoryId: 'cat1',
    active: true,
    isActive: true,
    emoji: '☕',
    sortOrder: 1,
    createdAt: new Date().toISOString(),
  };
  const prod2: Product = {
    id: 'prod2',
    name: 'شاي',
    nameEn: 'Tea',
    price: 1.0,
    basePrice: 1.0,
    category: 'cat1',
    categoryId: 'cat1',
    active: true,
    isActive: true,
    emoji: '🍵',
    sortOrder: 2,
    createdAt: new Date().toISOString(),
  };
  const prod3: Product = {
    id: 'prod3',
    name: 'عصير برتقال',
    nameEn: 'Orange Juice',
    price: 2.0,
    basePrice: 2.0,
    category: 'cat2',
    categoryId: 'cat2',
    active: true,
    isActive: true,
    emoji: '🧃',
    sortOrder: 1,
    createdAt: new Date().toISOString(),
  };

  productsStore = {
    prod1,
    prod2,
    prod3,
  };

  // Sample Workers
  const worker1: Worker = {
    id: 'worker1',
    name: 'أحمد محمد',
    username: 'ahmed',
    password: '123456',
    position: 'كاشير',
    active: true,
    role: 'cashier',
    restaurantId: 'restaurant-1',
  };

  workersStore = {
    worker1,
  };

  // Sample Tables
  const table1: Table = {
    id: 'table1',
    tableNumber: '1',
    name: 'طاولة 1',
    area: 'داخلي',
    status: 'available',
    activeOrderId: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const table2: Table = {
    id: 'table2',
    tableNumber: '2',
    name: 'طاولة 2',
    area: 'VIP',
    status: 'available',
    activeOrderId: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  tablesStore = {
    table1,
    table2,
  };

  // Sample Rooms
  const room1: Room = {
    id: 'room1',
    roomNumber: '1',
    name: 'غرفة 1',
    status: 'available',
    isActive: true,
    activeOrderId: null,
    priceType: 'free',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  roomsStore = {
    room1,
  };

  // Sample Restaurant
  const restaurant: Restaurant = {
    id: 'restaurant-1',
    name: 'Mirmaia',
    type: 'cafe',
    username: 'admin',
    password: 'admin123',
    status: 'active',
  };

  restaurantsStore = {
    'restaurant-1': restaurant,
  };

  // Sample Orders
  const order1: Order = {
    id: 'order1',
    items: [
      {
        id: 'prod1',
        name: 'قهوة تركية',
        price: 1.5,
        quantity: 2,
        itemTotal: 3.0,
        emoji: '☕',
      },
    ],
    total: 3.0,
    subtotal: 3.0,
    status: 'paid',
    paymentMethod: 'cash',
    paymentStatus: 'paid',
    orderType: 'table',
    tableId: 'table1',
    tableNumber: '1',
    restaurantId: 'restaurant-1',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    timestamp: Date.now() - 2 * 60 * 60 * 1000,
    itemsCount: 2,
  };

  ordersStore = {
    order1,
  };
}

// Initialize on module load
initializeMockData();

// Export stores for direct access if needed
export const getOrdersStore = () => ordersStore;
export const getProductsStore = () => productsStore;
export const getCategoriesStore = () => categoriesStore;
export const getWorkersStore = () => workersStore;
export const getTablesStore = () => tablesStore;
export const getRoomsStore = () => roomsStore;
export const getRestaurantsStore = () => restaurantsStore;
export const getSessionsStore = () => sessionsStore;
export const getInvoicesStore = () => invoicesStore;
export const getStockMovementsStore = () => stockMovementsStore;
export const getDailyClosingsStore = () => dailyClosingsStore;

// Helper to generate IDs
export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

