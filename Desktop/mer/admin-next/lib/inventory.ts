// Firebase database imports removed - using mock data services
import { RESTAURANT_ID } from './firebase/config';
import { getProducts, updateProduct } from './firebase/database';

// Types
export interface InventoryProduct {
  id: string;
  name: string;
  nameEn?: string;
  category: string;
  categoryId: string;
  categoryName?: string;
  sku?: string;
  barcode?: string;
  stockQty: number;
  minStock: number;
  cost?: number;
  price: number;
  imageUrl?: string;
  emoji?: string;
  isActive: boolean;
  lastStockUpdate?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'in' | 'out' | 'adjust';
  qtyChange: number;
  prevQty: number;
  newQty: number;
  reason?: string;
  note?: string;
  supplier?: string;
  createdBy: string;
  createdByName?: string;
  createdAt: string;
  timestamp: number;
}

export interface InventoryStats {
  totalProducts: number;
  totalInStock: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalStockValue: number;
  todayMovementsIn: number;
  todayMovementsOut: number;
}

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

// Database paths removed - using mock data services

// Get stock status
export const getStockStatus = (product: InventoryProduct): StockStatus => {
  if (product.stockQty <= 0) return 'out_of_stock';
  if (product.stockQty <= product.minStock) return 'low_stock';
  return 'in_stock';
};

// Get all inventory products
export const getInventoryProducts = async (): Promise<InventoryProduct[]> => {
  const productsData = await getProducts();
  
  const products = productsData.map((product: any) => ({
    id: product.id,
    name: product.name || '',
    nameEn: product.nameEn,
    category: product.category || '',
    categoryId: product.categoryId || product.category || '',
    sku: product.sku || '',
    barcode: product.barcode || '',
    stockQty: product.stockQty ?? product.stock ?? 0,
    minStock: product.minStock ?? 10,
    cost: product.cost,
    price: product.price || 0,
    imageUrl: product.imageUrl || product.image,
    emoji: product.emoji,
    isActive: product.active !== false && product.isActive !== false,
    lastStockUpdate: product.lastStockUpdate,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  }));

  return products.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
};

// Get inventory stats
export const getInventoryStats = async (): Promise<InventoryStats> => {
  const products = await getInventoryProducts();
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStart = today.getTime();

  // Get today's movements (using mock store)
  const { getStockMovementsStore } = await import('./data/mockData');
  const movementsStore = getStockMovementsStore();
  const movementsData = Object.values(movementsStore);
  
  let todayIn = 0;
  let todayOut = 0;

  movementsData.forEach((movement: any) => {
    if (movement.timestamp >= todayStart) {
      if (movement.type === 'in') {
        todayIn += Math.abs(movement.qtyChange);
      } else if (movement.type === 'out') {
        todayOut += Math.abs(movement.qtyChange);
      }
    }
  });

  const totalProducts = products.length;
  const outOfStockCount = products.filter(p => p.stockQty <= 0).length;
  const lowStockCount = products.filter(p => p.stockQty > 0 && p.stockQty <= p.minStock).length;
  const totalInStock = totalProducts - outOfStockCount;
  const totalStockValue = products.reduce((sum, p) => sum + (p.stockQty * (p.cost || p.price)), 0);

  return {
    totalProducts,
    totalInStock,
    lowStockCount,
    outOfStockCount,
    totalStockValue,
    todayMovementsIn: todayIn,
    todayMovementsOut: todayOut,
  };
};

// Add stock (IN)
export const addStock = async (
  productId: string,
  quantity: number,
  userId: string,
  userName?: string,
  note?: string,
  supplier?: string
): Promise<void> => {
  const { getProduct } = await import('./firebase/database');
  const product = await getProduct(productId);
  if (!product) {
    throw new Error('المنتج غير موجود');
  }

  const prevQty = (product as any).stockQty ?? (product as any).stock ?? 0;
  const newQty = prevQty + quantity;

  // Update product stock
  await updateProduct(productId, {
    stockQty: newQty,
    stock: newQty,
    lastStockUpdate: new Date().toISOString(),
  } as any);

  // Create stock movement record
  const { getStockMovementsStore, generateId } = await import('./data/mockData');
  const movementsStore = getStockMovementsStore();
  const movementId = generateId();
  const movement: StockMovement = {
    id: movementId,
    productId,
    productName: product.name,
    type: 'in',
    qtyChange: quantity,
    prevQty,
    newQty,
    reason: 'إضافة مخزون',
    note,
    supplier,
    createdBy: userId,
    createdByName: userName,
    createdAt: new Date().toISOString(),
    timestamp: Date.now(),
  };

  movementsStore[movementId] = movement;
};

// Remove stock (OUT)
export const removeStock = async (
  productId: string,
  quantity: number,
  reason: string,
  userId: string,
  userName?: string,
  note?: string
): Promise<void> => {
  const { getProduct } = await import('./firebase/database');
  const product = await getProduct(productId);
  if (!product) {
    throw new Error('المنتج غير موجود');
  }

  const prevQty = (product as any).stockQty ?? (product as any).stock ?? 0;
  const newQty = Math.max(0, prevQty - quantity);

  // Update product stock
  await updateProduct(productId, {
    stockQty: newQty,
    stock: newQty,
    lastStockUpdate: new Date().toISOString(),
  } as any);

  // Create stock movement record
  const { getStockMovementsStore, generateId } = await import('./data/mockData');
  const movementsStore = getStockMovementsStore();
  const movementId = generateId();
  const movement: StockMovement = {
    id: movementId,
    productId,
    productName: product.name,
    type: 'out',
    qtyChange: -quantity,
    prevQty,
    newQty,
    reason,
    note,
    createdBy: userId,
    createdByName: userName,
    createdAt: new Date().toISOString(),
    timestamp: Date.now(),
  };

  movementsStore[movementId] = movement;
};

// Adjust stock (set exact quantity)
export const adjustStock = async (
  productId: string,
  newQuantity: number,
  reason: string,
  userId: string,
  userName?: string,
  note?: string
): Promise<void> => {
  const { getProduct } = await import('./firebase/database');
  const product = await getProduct(productId);
  if (!product) {
    throw new Error('المنتج غير موجود');
  }

  const prevQty = (product as any).stockQty ?? (product as any).stock ?? 0;
  const qtyChange = newQuantity - prevQty;

  // Update product stock
  await updateProduct(productId, {
    stockQty: newQuantity,
    stock: newQuantity,
    lastStockUpdate: new Date().toISOString(),
  } as any);

  // Create stock movement record
  const { getStockMovementsStore, generateId } = await import('./data/mockData');
  const movementsStore = getStockMovementsStore();
  const movementId = generateId();
  const movement: StockMovement = {
    id: movementId,
    productId,
    productName: product.name,
    type: 'adjust',
    qtyChange,
    prevQty,
    newQty: newQuantity,
    reason,
    note,
    createdBy: userId,
    createdByName: userName,
    createdAt: new Date().toISOString(),
    timestamp: Date.now(),
  };

  movementsStore[movementId] = movement;
};

// Get stock movements for a product
export const getProductStockHistory = async (
  productId: string,
  startDate?: Date,
  endDate?: Date
): Promise<StockMovement[]> => {
  const { getStockMovementsStore } = await import('./data/mockData');
  const movementsStore = getStockMovementsStore();
  const data = Object.values(movementsStore);

  let movements = data
    .filter((m: any) => m.productId === productId);

  // Filter by date range
  if (startDate) {
    const startTime = startDate.getTime();
    movements = movements.filter((m: StockMovement) => m.timestamp >= startTime);
  }
  if (endDate) {
    const endTime = endDate.getTime();
    movements = movements.filter((m: StockMovement) => m.timestamp <= endTime);
  }

  return movements.sort((a, b) => b.timestamp - a.timestamp);
};

// Get all stock movements (for admin view)
export const getAllStockMovements = async (
  limit: number = 100,
  startDate?: Date,
  endDate?: Date
): Promise<StockMovement[]> => {
  const { getStockMovementsStore } = await import('./data/mockData');
  const movementsStore = getStockMovementsStore();
  let movements = Object.values(movementsStore) as StockMovement[];

  // Filter by date range
  if (startDate) {
    const startTime = startDate.getTime();
    movements = movements.filter((m: StockMovement) => m.timestamp >= startTime);
  }
  if (endDate) {
    const endTime = endDate.getTime();
    movements = movements.filter((m: StockMovement) => m.timestamp <= endTime);
  }

  return movements
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, limit);
};

// Update product stock settings (minStock, cost, sku, barcode)
export const updateProductStockSettings = async (
  productId: string,
  updates: {
    minStock?: number;
    cost?: number;
    sku?: string;
    barcode?: string;
  }
): Promise<void> => {
  await updateProduct(productId, {
    ...updates,
    updatedAt: new Date().toISOString(),
  } as any);
};

// Export inventory to CSV
export const exportInventoryToCSV = (products: InventoryProduct[]): string => {
  const headers = [
    'اسم المنتج',
    'التصنيف',
    'SKU',
    'الباركود',
    'الكمية',
    'الحد الأدنى',
    'التكلفة',
    'السعر',
    'الحالة',
  ];

  const rows = products.map(p => [
    p.name,
    p.categoryName || p.category,
    p.sku || '',
    p.barcode || '',
    p.stockQty.toString(),
    p.minStock.toString(),
    p.cost?.toString() || '',
    p.price.toString(),
    getStockStatus(p) === 'out_of_stock' ? 'نفد' : 
      getStockStatus(p) === 'low_stock' ? 'منخفض' : 'متوفر',
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\n');

  return csvContent;
};

// Download CSV
export const downloadCSV = (csvContent: string, filename: string): void => {
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
};

// Stock out reasons
export const STOCK_OUT_REASONS = [
  { id: 'sale', label: 'بيع' },
  { id: 'waste', label: 'تالف / هدر' },
  { id: 'return', label: 'مرتجع للمورد' },
  { id: 'damage', label: 'تلف' },
  { id: 'expired', label: 'منتهي الصلاحية' },
  { id: 'internal', label: 'استخدام داخلي' },
  { id: 'other', label: 'سبب آخر' },
];

// Adjustment reasons
export const ADJUSTMENT_REASONS = [
  { id: 'inventory_count', label: 'جرد المخزون' },
  { id: 'correction', label: 'تصحيح خطأ' },
  { id: 'initial', label: 'إدخال أولي' },
  { id: 'system_sync', label: 'مزامنة النظام' },
  { id: 'other', label: 'سبب آخر' },
];



