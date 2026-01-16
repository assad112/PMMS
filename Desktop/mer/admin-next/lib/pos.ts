// Firebase database imports removed - using mock data services
import { 
  RESTAURANT_ID 
} from './firebase/config';
import { 
  Order, 
  OrderItem, 
  Product, 
  Category, 
  Table, 
  Room,
  getProducts,
  getCategories,
  getTables,
  getRooms,
  getOrder,
  getOrders,
  createOrder,
  updateOrderStatus,
  updateOrderPaymentStatus,
  setTableStatus,
  setRoomStatus
} from './firebase/database';

// POS Types
export interface CartItem {
  id: string;
  productId: string;
  name: string;
  emoji?: string;
  variationId?: string;
  variationName?: string;
  unitPrice: number;
  quantity: number;
  note?: string;
  lineTotal: number;
}

export interface POSOrder {
  items: CartItem[];
  subtotal: number;
  discount: { percent: number; amount: number };
  tax: { percent: number; amount: number };
  total: number;
  orderType: 'table' | 'room' | 'takeaway';
  tableId?: string;
  tableNumber?: string;
  roomId?: string;
  roomNumber?: string;
  customerName?: string;
  customerPhone?: string;
}

export interface PaymentInfo {
  method: 'cash' | 'card';
  receivedAmount: number;
  change: number;
}

export interface Invoice {
  id: string;
  orderId: string;
  orderNumber: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: 'cash' | 'card';
  receivedAmount?: number;
  change?: number;
  cashierId: string;
  cashierName?: string;
  createdAt: string;
  restaurantId: string;
}

// Database paths removed - using mock data services directly

// Get active products for POS
export const getPOSProducts = async (): Promise<Product[]> => {
  const products = await getProducts();
  return products.filter(p => p.active !== false && p.isActive !== false);
};

// Get active categories for POS
export const getPOSCategories = async (): Promise<Category[]> => {
  const categories = await getCategories();
  return categories.filter(c => c.active !== false && c.isActive !== false);
};

// Get available tables
export const getAvailableTables = async (): Promise<Table[]> => {
  const tables = await getTables();
  return tables.filter(t => t.status === 'available');
};

// Get available rooms
export const getAvailableRooms = async (): Promise<Room[]> => {
  const rooms = await getRooms();
  return rooms.filter(r => r.status === 'available' && r.isActive !== false);
};

// Create POS Order
export const createPOSOrder = async (
  order: POSOrder,
  userId: string,
  userName?: string
): Promise<string> => {
  const orderItems: OrderItem[] = order.items.map(item => ({
    id: item.productId,
    name: item.name,
    price: item.unitPrice,
    quantity: item.quantity,
    itemTotal: item.lineTotal,
    emoji: item.emoji,
    note: item.note,
  }));

  const orderData: Omit<Order, 'id'> = {
    items: orderItems,
    subtotal: order.subtotal,
    discount: order.discount,
    total: order.total,
    status: 'pending',
    paymentStatus: 'pending',
    orderType: order.orderType,
    tableId: order.tableId,
    tableNumber: order.tableNumber,
    roomId: order.roomId,
    roomNumber: order.roomNumber,
    customerName: order.customerName,
    workerId: userId,
    workerName: userName,
    source: 'cashier',
    restaurantId: RESTAURANT_ID,
    createdAt: new Date().toISOString(),
    timestamp: Date.now(),
    itemsCount: orderItems.reduce((sum, item) => sum + item.quantity, 0),
  };

  const orderId = await createOrder(orderData);

  // Update table/room status
  if (order.orderType === 'table' && order.tableId) {
    await setTableStatus(order.tableId, 'occupied', orderId);
  } else if (order.orderType === 'room' && order.roomId) {
    await setRoomStatus(order.roomId, 'occupied', orderId);
  }

  return orderId;
};

// Pay and close order
export const payAndCloseOrder = async (
  orderId: string,
  payment: PaymentInfo,
  userId: string,
  userName?: string
): Promise<string> => {
  // Get order
  const order = await getOrder(orderId);
  if (!order) {
    throw new Error('Order not found');
  }
  
  // Create invoice (using mock store)
  const { getInvoicesStore, generateId } = await import('./data/mockData');
  const invoicesStore = getInvoicesStore();
  const invoiceId = generateId();
  
  const invoice: Invoice = {
    id: invoiceId,
    orderId: orderId,
    orderNumber: orderId.slice(-6).toUpperCase(),
    items: order.items.map(item => ({
      id: item.id,
      productId: item.id,
      name: item.name,
      unitPrice: item.price,
      quantity: item.quantity,
      lineTotal: item.itemTotal || item.price * item.quantity,
      emoji: item.emoji,
      note: item.note,
    })),
    subtotal: order.subtotal || order.total,
    discount: order.discount?.amount || 0,
    tax: 0,
    total: order.total,
    paymentMethod: payment.method,
    receivedAmount: payment.receivedAmount,
    change: payment.change,
    cashierId: userId,
    cashierName: userName,
    createdAt: new Date().toISOString(),
    restaurantId: RESTAURANT_ID,
  };
  
  invoicesStore[invoiceId] = invoice;
  
  // Update order
  await updateOrderStatus(orderId, 'completed');
  await updateOrderPaymentStatus(orderId, 'paid');
  
  // Update order payment method (need to extend updateOrderStatus or create new function)
  const { getOrdersStore } = await import('./data/mockData');
  const ordersStore = getOrdersStore();
  if (ordersStore[orderId]) {
    ordersStore[orderId] = {
      ...ordersStore[orderId],
      paymentMethod: payment.method,
      paidAt: new Date().toISOString(),
    };
  }
  
  // Release table/room
  if (order.tableId) {
    await setTableStatus(order.tableId, 'available');
  }
  if (order.roomId) {
    await setRoomStatus(order.roomId, 'available');
  }
  
  return invoiceId;
};

// Get today's pending orders
export const getTodayPendingOrders = async (): Promise<Order[]> => {
  const orders = await getOrders();
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStart = today.getTime();
  
  return orders
    .filter((order: Order) => {
      const orderTime = order.timestamp || new Date(order.createdAt).getTime();
      return orderTime >= todayStart && 
        order.status !== 'completed' && 
        order.status !== 'cancelled' &&
        order.source === 'cashier';
    })
    .sort((a, b) => {
      const timeA = a.timestamp || new Date(a.createdAt).getTime();
      const timeB = b.timestamp || new Date(b.createdAt).getTime();
      return timeB - timeA;
    });
};

// Get order by ID
export const getPOSOrder = async (orderId: string): Promise<Order | null> => {
  return await getOrder(orderId);
};

// Update order items (add more items to existing order)
export const addItemsToOrder = async (
  orderId: string,
  newItems: CartItem[],
  newTotal: number
): Promise<void> => {
  const order = await getOrder(orderId);
  if (!order) {
    throw new Error('Order not found');
  }
  
  const updatedItems = [
    ...order.items,
    ...newItems.map(item => ({
      id: item.productId,
      name: item.name,
      price: item.unitPrice,
      quantity: item.quantity,
      itemTotal: item.lineTotal,
      emoji: item.emoji,
      note: item.note,
    })),
  ];
  
  const { getOrdersStore } = await import('./data/mockData');
  const ordersStore = getOrdersStore();
  if (ordersStore[orderId]) {
    ordersStore[orderId] = {
      ...ordersStore[orderId],
      items: updatedItems,
      total: newTotal,
      itemsCount: updatedItems.reduce((sum, item) => sum + item.quantity, 0),
      updatedAt: new Date().toISOString(),
    };
  }
};

// Cancel order
export const cancelPOSOrder = async (orderId: string): Promise<void> => {
  const order = await getOrder(orderId);
  if (!order) {
    throw new Error('Order not found');
  }
  
  await updateOrderStatus(orderId, 'cancelled');
  
  // Release table/room
  if (order.tableId) {
    await setTableStatus(order.tableId, 'available');
  }
  if (order.roomId) {
    await setRoomStatus(order.roomId, 'available');
  }
};

// Apply discount to order
export const applyDiscount = (
  subtotal: number,
  discountPercent: number
): { percent: number; amount: number } => {
  const amount = (subtotal * discountPercent) / 100;
  return { percent: discountPercent, amount };
};

// Calculate totals
export const calculateTotals = (
  items: CartItem[],
  discountPercent: number = 0,
  taxPercent: number = 0
): { subtotal: number; discount: { percent: number; amount: number }; tax: { percent: number; amount: number }; total: number } => {
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const discount = applyDiscount(subtotal, discountPercent);
  const afterDiscount = subtotal - discount.amount;
  const taxAmount = (afterDiscount * taxPercent) / 100;
  const total = afterDiscount + taxAmount;
  
  return {
    subtotal,
    discount,
    tax: { percent: taxPercent, amount: taxAmount },
    total,
  };
};

// Generate order number
export const generateOrderNumber = (): string => {
  const now = new Date();
  const datePart = now.toISOString().slice(2, 10).replace(/-/g, '');
  const timePart = now.getTime().toString().slice(-4);
  return `${datePart}-${timePart}`;
};



