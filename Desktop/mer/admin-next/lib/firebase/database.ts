// Mock database implementation - replaces Firebase Realtime Database
// All functions maintain the same interface for easy migration later

import {
  Order,
  OrderItem,
  Product,
  Category,
  Worker,
  Table,
  Room,
  Restaurant,
  DateRange,
} from '../data/types';
import {
  getOrdersStore,
  getProductsStore,
  getCategoriesStore,
  getWorkersStore,
  getTablesStore,
  getRoomsStore,
  getRestaurantsStore,
  generateId,
} from '../data/mockData';

// Re-export types for backward compatibility
export type {
  Order,
  OrderItem,
  Product,
  Category,
  Worker,
  Table,
  Room,
  Restaurant,
  DateRange,
};

export type { ProductVariation } from '../data/types';

// Restaurant ID constant (kept for compatibility)
export const RESTAURANT_ID = 'restaurant-1';

// Helper to simulate async delay
const delay = (ms: number = 50) => new Promise(resolve => setTimeout(resolve, ms));

// Orders
export const getOrders = async (): Promise<Order[]> => {
  await delay();
  const store = getOrdersStore();
  return Object.values(store);
};

export const getOrder = async (orderId: string): Promise<Order | null> => {
  await delay();
  const store = getOrdersStore();
  return store[orderId] || null;
};

export const listenToOrders = (callback: (orders: Order[]) => void): () => void => {
  // Simulate real-time updates by calling immediately and then periodically
  getOrders().then(callback);
  
  const interval = setInterval(() => {
    getOrders().then(callback);
  }, 2000); // Update every 2 seconds
  
  return () => clearInterval(interval);
};

export const updateOrderStatus = async (orderId: string, status: string): Promise<void> => {
  await delay();
  const store = getOrdersStore();
  if (store[orderId]) {
    store[orderId] = {
      ...store[orderId],
      status: status as Order['status'],
      updatedAt: new Date().toISOString(),
    } as Order;
  }
};

export const createOrder = async (order: Omit<Order, 'id'>): Promise<string> => {
  await delay();
  const store = getOrdersStore();
  const id = generateId();
  store[id] = {
    ...order,
    id,
    restaurantId: RESTAURANT_ID,
    createdAt: new Date().toISOString(),
    timestamp: Date.now(),
  };
  return id;
};

export const listenToOrder = (orderId: string, callback: (order: Order | null) => void): () => void => {
  // Simulate real-time updates
  getOrder(orderId).then(callback);
  
  const interval = setInterval(() => {
    getOrder(orderId).then(callback);
  }, 2000);
  
  return () => clearInterval(interval);
};

// Products
export const getProducts = async (): Promise<Product[]> => {
  await delay();
  const store = getProductsStore();
  return Object.values(store);
};

export const getProduct = async (productId: string): Promise<Product | null> => {
  await delay();
  const store = getProductsStore();
  return store[productId] || null;
};

export const createProduct = async (product: Omit<Product, 'id'>): Promise<string> => {
  await delay();
  const store = getProductsStore();
  const id = generateId();
  store[id] = {
    ...product,
    id,
    category: product.categoryId || product.category,
    categoryId: product.categoryId || product.category,
    active: product.isActive ?? product.active ?? true,
    isActive: product.isActive ?? product.active ?? true,
    createdAt: new Date().toISOString(),
  };
  return id;
};

export const updateProduct = async (productId: string, updates: Partial<Product>): Promise<void> => {
  await delay();
  const store = getProductsStore();
  if (store[productId]) {
    const updateData: any = {
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    
    if (updates.categoryId) {
      updateData.category = updates.categoryId;
    }
    if (updates.isActive !== undefined) {
      updateData.active = updates.isActive;
    }
    
    store[productId] = {
      ...store[productId],
      ...updateData,
    };
  }
};

export const deleteProduct = async (productId: string): Promise<void> => {
  await delay();
  const store = getProductsStore();
  delete store[productId];
};

export const bulkUpdateProducts = async (updates: { id: string; data: Partial<Product> }[]): Promise<void> => {
  await delay();
  const store = getProductsStore();
  updates.forEach(({ id, data }) => {
    if (store[id]) {
      store[id] = {
        ...store[id],
        ...data,
        updatedAt: new Date().toISOString(),
      };
    }
  });
};

// Categories
export const getCategories = async (): Promise<Category[]> => {
  await delay();
  const store = getCategoriesStore();
  return Object.values(store).sort((a, b) => (a.order || a.sortOrder || 0) - (b.order || b.sortOrder || 0));
};

export const createCategory = async (category: Omit<Category, 'id'>): Promise<string> => {
  await delay();
  const store = getCategoriesStore();
  const id = generateId();
  store[id] = {
    ...category,
    id,
    createdAt: new Date().toISOString(),
  };
  return id;
};

export const updateCategory = async (categoryId: string, updates: Partial<Category>): Promise<void> => {
  await delay();
  const store = getCategoriesStore();
  if (store[categoryId]) {
    store[categoryId] = {
      ...store[categoryId],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
  }
};

export const deleteCategory = async (categoryId: string): Promise<void> => {
  await delay();
  const store = getCategoriesStore();
  delete store[categoryId];
};

export const getProductsByCategory = async (categoryId: string): Promise<Product[]> => {
  const products = await getProducts();
  return products.filter(p => p.category === categoryId || p.categoryId === categoryId);
};

export const getCategoryProductCount = async (categoryId: string): Promise<number> => {
  const products = await getProductsByCategory(categoryId);
  return products.length;
};

export const moveProductsToCategory = async (fromCategoryId: string, toCategoryId: string): Promise<void> => {
  await delay();
  const products = await getProductsByCategory(fromCategoryId);
  const store = getProductsStore();
  
  products.forEach(product => {
    if (store[product.id]) {
      store[product.id] = {
        ...store[product.id],
        category: toCategoryId,
        categoryId: toCategoryId,
        updatedAt: new Date().toISOString(),
      };
    }
  });
};

// Workers
export const getWorkers = async (): Promise<Worker[]> => {
  await delay();
  const store = getWorkersStore();
  return Object.values(store);
};

export const getWorker = async (workerId: string): Promise<Worker | null> => {
  await delay();
  const store = getWorkersStore();
  return store[workerId] || null;
};

export const createWorker = async (worker: Omit<Worker, 'id'>): Promise<string> => {
  await delay();
  const store = getWorkersStore();
  const id = generateId();
  store[id] = {
    ...worker,
    id,
    restaurantId: RESTAURANT_ID,
  };
  return id;
};

export const updateWorker = async (workerId: string, updates: Partial<Worker>): Promise<void> => {
  await delay();
  const store = getWorkersStore();
  if (store[workerId]) {
    store[workerId] = {
      ...store[workerId],
      ...updates,
    };
  }
};

export const deleteWorker = async (workerId: string): Promise<void> => {
  await delay();
  const store = getWorkersStore();
  delete store[workerId];
};

// Restaurant
export const getRestaurant = async (): Promise<Restaurant | null> => {
  await delay();
  const store = getRestaurantsStore();
  return store[RESTAURANT_ID] || null;
};

// Sales/Statistics
export const getTodayOrders = async (): Promise<Order[]> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStart = today.getTime();
  
  const orders = await getOrders();
  return orders.filter((order) => {
    const orderTime = order.timestamp || (order.createdAt ? new Date(order.createdAt).getTime() : 0);
    return orderTime >= todayStart && order.status !== 'cancelled';
  });
};

export const getDateRangeForFilter = (filter: 'today' | 'week' | 'month' | 'year' | 'custom', customStart?: string, customEnd?: string): DateRange => {
  const now = new Date();
  let start: Date;
  let end: Date;

  switch (filter) {
    case 'today':
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      break;
    case 'week':
      const dayOfWeek = now.getDay();
      const daysFromSaturday = dayOfWeek === 6 ? 0 : dayOfWeek + 1;
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysFromSaturday, 0, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      break;
    case 'month':
      start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      break;
    case 'year':
      start = new Date(now.getFullYear(), 0, 1, 0, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      break;
    case 'custom':
      start = customStart ? new Date(customStart) : new Date(now.getFullYear(), now.getMonth(), 1);
      start.setHours(0, 0, 0, 0);
      end = customEnd ? new Date(customEnd) : now;
      end.setHours(23, 59, 59, 999);
      break;
    default:
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  }

  return { start, end };
};

export const getOrdersByDateRange = async (dateRange: DateRange): Promise<Order[]> => {
  const orders = await getOrders();
  
  return orders
    .filter((order) => {
      const orderTime = order.timestamp || (order.createdAt ? new Date(order.createdAt).getTime() : 0);
      return orderTime >= dateRange.start.getTime() && orderTime <= dateRange.end.getTime();
    })
    .sort((a, b) => {
      const timeA = a.timestamp || (a.createdAt ? new Date(a.createdAt).getTime() : 0);
      const timeB = b.timestamp || (b.createdAt ? new Date(b.createdAt).getTime() : 0);
      return timeB - timeA;
    });
};

export const updateOrderPaymentStatus = async (orderId: string, paymentStatus: 'pending' | 'paid'): Promise<void> => {
  await delay();
  const store = getOrdersStore();
  if (store[orderId]) {
    const updates: any = {
      paymentStatus,
      updatedAt: new Date().toISOString(),
    };
    
    if (paymentStatus === 'paid') {
      updates.paidAt = new Date().toISOString();
    }
    
    store[orderId] = {
      ...store[orderId],
      ...updates,
    };
  }
};

export const getSalesStats = async (startDate?: Date, endDate?: Date) => {
  const orders = await getOrders();
  
  let filteredOrders = orders.filter((o) => o.status !== 'cancelled');
  
  if (startDate && endDate) {
    const start = startDate.getTime();
    const end = endDate.getTime();
    filteredOrders = filteredOrders.filter((order) => {
      const orderTime = order.timestamp || (order.createdAt ? new Date(order.createdAt).getTime() : 0);
      return orderTime >= start && orderTime <= end;
    });
  }
  
  const totalRevenue = filteredOrders
    .filter((o) => o.status === 'paid' || o.status === 'completed')
    .reduce((sum, o) => sum + (o.total || 0), 0);
  
  const ordersCount = filteredOrders.length;
  const paidOrders = filteredOrders.filter((o) => o.status === 'paid' || o.status === 'completed').length;
  const itemsSold = filteredOrders.reduce((sum, o) => sum + (o.itemsCount || o.items?.length || 0), 0);
  
  return {
    totalRevenue,
    ordersCount,
    paidOrders,
    itemsSold,
    averageOrder: ordersCount > 0 ? totalRevenue / paidOrders : 0,
  };
};

// Tables
export const getTables = async (): Promise<Table[]> => {
  await delay();
  const store = getTablesStore();
  return Object.values(store);
};

export const getTable = async (tableId: string): Promise<Table | null> => {
  await delay();
  const store = getTablesStore();
  return store[tableId] || null;
};

export const listenToTables = (callback: (tables: Table[]) => void): () => void => {
  getTables().then(callback);
  
  const interval = setInterval(() => {
    getTables().then(callback);
  }, 2000);
  
  return () => clearInterval(interval);
};

export const isTableNumberUnique = async (tableNumber: string, excludeTableId?: string): Promise<boolean> => {
  const tables = await getTables();
  return !tables.some(t => 
    t.tableNumber === tableNumber && t.id !== excludeTableId
  );
};

export const createTable = async (table: Omit<Table, 'id'>): Promise<string> => {
  await delay();
  const isUnique = await isTableNumberUnique(table.tableNumber);
  if (!isUnique) {
    throw new Error(`رقم الطاولة "${table.tableNumber}" موجود مسبقاً`);
  }

  const store = getTablesStore();
  const id = generateId();
  store[id] = {
    ...table,
    id,
    status: table.status || 'available',
    activeOrderId: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  return id;
};

export const updateTable = async (tableId: string, updates: Partial<Table>): Promise<void> => {
  await delay();
  if (updates.tableNumber) {
    const isUnique = await isTableNumberUnique(updates.tableNumber, tableId);
    if (!isUnique) {
      throw new Error(`رقم الطاولة "${updates.tableNumber}" موجود مسبقاً`);
    }
  }

  const store = getTablesStore();
  if (store[tableId]) {
    const updateData: any = {
      updatedAt: new Date().toISOString(),
    };
    
    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined) {
        updateData[key] = value;
      }
    });
    
    store[tableId] = {
      ...store[tableId],
      ...updateData,
    };
  }
};

export const deleteTable = async (tableId: string): Promise<void> => {
  await delay();
  const store = getTablesStore();
  delete store[tableId];
};

export const setTableStatus = async (
  tableId: string, 
  status: 'available' | 'reserved' | 'occupied',
  activeOrderId?: string | null,
  reservedBy?: string
): Promise<void> => {
  await delay();
  const store = getTablesStore();
  if (store[tableId]) {
    const updates: Partial<Table> = {
      status,
      updatedAt: new Date().toISOString(),
    };
    
    if (status === 'available') {
      updates.activeOrderId = null;
      updates.reservedBy = undefined;
      updates.reservedAt = undefined;
    } else if (status === 'reserved') {
      updates.reservedBy = reservedBy;
      updates.reservedAt = new Date().toISOString();
    } else if (status === 'occupied' && activeOrderId) {
      updates.activeOrderId = activeOrderId;
    }
    
    store[tableId] = {
      ...store[tableId],
      ...updates,
    };
  }
};

export const getTableWithOrder = async (tableId: string): Promise<Table | null> => {
  const table = await getTable(tableId);
  if (!table) return null;
  
  if (table.activeOrderId) {
    const order = await getOrder(table.activeOrderId);
    return { ...table, activeOrder: order };
  }
  
  return table;
};

export const getOrdersByTable = async (tableId: string): Promise<Order[]> => {
  const orders = await getOrders();
  return orders
    .filter(order => order.tableId === tableId)
    .sort((a, b) => {
      const timeA = a.timestamp || (a.createdAt ? new Date(a.createdAt).getTime() : 0);
      const timeB = b.timestamp || (b.createdAt ? new Date(b.createdAt).getTime() : 0);
      return timeB - timeA;
    });
};

// Rooms
export const getRooms = async (): Promise<Room[]> => {
  await delay();
  const store = getRoomsStore();
  return Object.values(store).sort((a, b) => {
    const numA = parseInt(String(a.roomNumber)) || 0;
    const numB = parseInt(String(b.roomNumber)) || 0;
    return numA - numB;
  });
};

export const getRoom = async (roomId: string): Promise<Room | null> => {
  await delay();
  const store = getRoomsStore();
  return store[roomId] || null;
};

export const listenToRooms = (callback: (rooms: Room[]) => void): () => void => {
  getRooms().then(callback);
  
  const interval = setInterval(() => {
    getRooms().then(callback);
  }, 2000);
  
  return () => clearInterval(interval);
};

export const createRoom = async (room: Omit<Room, 'id'>): Promise<string> => {
  await delay();
  const store = getRoomsStore();
  const id = generateId();
  store[id] = {
    ...room,
    id,
    status: room.status || 'available',
    isActive: room.isActive ?? true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  return id;
};

export const updateRoom = async (roomId: string, updates: Partial<Room>): Promise<void> => {
  await delay();
  const store = getRoomsStore();
  if (store[roomId]) {
    const cleanUpdates: Record<string, unknown> = {
      updatedAt: new Date().toISOString(),
    };
    
    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined) {
        cleanUpdates[key] = value;
      }
    });
    
    store[roomId] = {
      ...store[roomId],
      ...cleanUpdates,
    } as Room;
  }
};

export const deleteRoom = async (roomId: string): Promise<void> => {
  await delay();
  const store = getRoomsStore();
  delete store[roomId];
};

export const setRoomStatus = async (
  roomId: string, 
  status: 'available' | 'reserved' | 'occupied',
  activeOrderId?: string | null,
  reservedBy?: string
): Promise<void> => {
  await delay();
  const store = getRoomsStore();
  if (store[roomId]) {
    const updates: Partial<Room> = {
      status,
      updatedAt: new Date().toISOString(),
    };
    
    if (status === 'available') {
      updates.activeOrderId = null;
      updates.reservedBy = undefined;
      updates.reservedAt = undefined;
    } else if (status === 'reserved') {
      updates.reservedBy = reservedBy;
      updates.reservedAt = new Date().toISOString();
    } else if (status === 'occupied' && activeOrderId) {
      updates.activeOrderId = activeOrderId;
    }
    
    store[roomId] = {
      ...store[roomId],
      ...updates,
    };
  }
};

export const getRoomWithOrder = async (roomId: string): Promise<Room | null> => {
  const room = await getRoom(roomId);
  if (!room) return null;
  
  if (room.activeOrderId) {
    const order = await getOrder(room.activeOrderId);
    return { ...room, activeOrder: order };
  }
  
  return room;
};

export const getOrdersByRoom = async (roomId: string): Promise<Order[]> => {
  const orders = await getOrders();
  return orders
    .filter(order => order.roomId === roomId || order.orderType === 'room')
    .sort((a, b) => {
      const timeA = a.timestamp || (a.createdAt ? new Date(a.createdAt).getTime() : 0);
      const timeB = b.timestamp || (b.createdAt ? new Date(b.createdAt).getTime() : 0);
      return timeB - timeA;
    });
};

export const getRoomOrders = async (): Promise<Order[]> => {
  const orders = await getOrders();
  return orders
    .filter(order => order.orderType === 'room' || order.roomId)
    .sort((a, b) => {
      const timeA = a.timestamp || (a.createdAt ? new Date(a.createdAt).getTime() : 0);
      const timeB = b.timestamp || (b.createdAt ? new Date(b.createdAt).getTime() : 0);
      return timeB - timeA;
    });
};

export const getRoomOrdersByDateRange = async (dateRange: DateRange): Promise<Order[]> => {
  const orders = await getRoomOrders();
  return orders.filter((order) => {
    const orderTime = order.timestamp || (order.createdAt ? new Date(order.createdAt).getTime() : 0);
    return orderTime >= dateRange.start.getTime() && orderTime <= dateRange.end.getTime();
  });
};

export const createRoomOrder = async (
  roomId: string, 
  orderData: Omit<Order, 'id' | 'createdAt' | 'restaurantId' | 'orderType' | 'roomId'>
): Promise<string> => {
  const room = await getRoom(roomId);
  if (!room) throw new Error('Room not found');

  const orderId = await createOrder({
    ...orderData,
    roomId,
    roomNumber: room.roomNumber,
    orderType: 'room',
    restaurantId: RESTAURANT_ID,
    createdAt: new Date().toISOString(),
    status: orderData.status || 'pending',
    itemsCount: orderData.items.reduce((sum, item) => sum + item.quantity, 0),
  });

  await setRoomStatus(roomId, 'occupied', orderId);
  return orderId;
};

export const closeRoomOrder = async (orderId: string, roomId: string): Promise<void> => {
  await updateOrderStatus(orderId, 'completed');
  await updateOrderPaymentStatus(orderId, 'paid');
  await setRoomStatus(roomId, 'available');
};
