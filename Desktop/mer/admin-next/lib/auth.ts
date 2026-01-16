// Mock auth implementation - replaces Firebase database calls
// Uses mock data stores instead of Firebase Realtime Database

import { RESTAURANT_ID } from './firebase/config';
import {
  getRestaurantsStore,
  getWorkersStore,
  getSessionsStore,
  generateId,
} from './data/mockData';
import { getWorkers, updateWorker } from './firebase/database';

export type UserRole = 'admin' | 'cashier' | 'staff';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  restaurantId: string;
  position?: string;
  permissions?: string[];
}

interface Session {
  userId: string;
  userType: UserRole;
  createdAt: number;
  expiresAt: number;
  restaurantId?: string;
}

// Check if we're in browser
const isBrowser = typeof window !== 'undefined';

// Session management
const SESSION_KEY = 'auth_session_id';
const USER_DATA_KEY = 'auth_user_data';
const USER_TYPE_KEY = 'auth_user_type';

// Helper to simulate async delay
const delay = (ms: number = 50) => new Promise(resolve => setTimeout(resolve, ms));

// Login for admin (via restaurants)
export const loginAdmin = async (username: string, password: string): Promise<User> => {
  await delay();
  
  // First, try to find in restaurants (restaurant admin)
  const restaurantsStore = getRestaurantsStore();
  let adminFound: any = null;
  
  for (const key in restaurantsStore) {
    const restaurant = restaurantsStore[key];
    if (restaurant.username === username && restaurant.password === password) {
      adminFound = { ...restaurant, id: key, isRestaurantAdmin: true };
      break;
    }
  }

  // If not found in restaurants, try workers with admin role
  if (!adminFound) {
    const workersStore = getWorkersStore();
    for (const key in workersStore) {
      const worker = workersStore[key];
      if (
        worker.username === username && 
        worker.password === password &&
        (worker.active !== false)
      ) {
        adminFound = { ...worker, id: key, isWorker: true };
        break;
      }
    }
  }
  
  if (!adminFound) {
    throw new Error('اسم المستخدم أو كلمة المرور غير صحيحة');
  }

  // Check if user is active (for workers)
  if (adminFound.isWorker && (adminFound.active === false)) {
    throw new Error('هذا الحساب معطل. تواصل مع المدير.');
  }
  
  // Determine role
  const role: UserRole = adminFound.isRestaurantAdmin ? 'admin' : (adminFound.role || 'staff');
  
  // Create session
  const sessionId = `${role}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const userData: User = {
    id: adminFound.id,
    username: adminFound.username,
    name: adminFound.name || adminFound.fullName || 'مستخدم',
    role,
    restaurantId: RESTAURANT_ID,
    position: adminFound.position,
    permissions: adminFound.permissions,
  };

  if (isBrowser) {
    sessionStorage.setItem(SESSION_KEY, sessionId);
    sessionStorage.setItem(USER_TYPE_KEY, role);
    sessionStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
  }
  
  // Save session to mock store
  const sessionsStore = getSessionsStore();
  sessionsStore[sessionId] = {
    userId: adminFound.id,
    userType: role,
    createdAt: Date.now(),
    expiresAt: Date.now() + (24 * 60 * 60 * 1000), // 24 hours
    restaurantId: RESTAURANT_ID,
  };

  // Update last login for workers
  if (adminFound.isWorker) {
    await updateWorker(adminFound.id, {
      lastLoginAt: new Date().toISOString(),
    } as any);
  }
  
  return userData;
};

// Login for employees (staff/cashier)
export const loginEmployee = async (username: string, password: string): Promise<User> => {
  await delay();
  
  const workersStore = getWorkersStore();
  let workerFound: any = null;
  let workerId: string = '';
  
  for (const key in workersStore) {
    const worker = workersStore[key];
    if (worker.username === username && worker.password === password) {
      workerFound = { ...worker, id: key };
      workerId = key;
      break;
    }
  }
  
  if (!workerFound) {
    throw new Error('اسم المستخدم أو كلمة المرور غير صحيحة');
  }

  // Check if active
  if (workerFound.active === false) {
    throw new Error('هذا الحساب معطل. تواصل مع المدير.');
  }
  
  const role: UserRole = workerFound.role || 'staff';
  
  // Create session
  const sessionId = `${role}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const userData: User = {
    id: workerId,
    username: workerFound.username,
    name: workerFound.name || workerFound.fullName || 'موظف',
    role,
    restaurantId: RESTAURANT_ID,
    position: workerFound.position,
    permissions: workerFound.permissions,
  };

  if (isBrowser) {
    sessionStorage.setItem(SESSION_KEY, sessionId);
    sessionStorage.setItem(USER_TYPE_KEY, role);
    sessionStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
  }
  
  // Save session to mock store
  const sessionsStore = getSessionsStore();
  sessionsStore[sessionId] = {
    userId: workerId,
    userType: role,
    createdAt: Date.now(),
    expiresAt: Date.now() + (12 * 60 * 60 * 1000), // 12 hours for employees
    restaurantId: RESTAURANT_ID,
  };

  // Update last login
  await updateWorker(workerId, {
    lastLoginAt: new Date().toISOString(),
  } as any);
  
  return userData;
};

export const logout = async (): Promise<void> => {
  if (!isBrowser) return;
  
  const sessionId = sessionStorage.getItem(SESSION_KEY);
  
  if (sessionId) {
    const sessionsStore = getSessionsStore();
    delete sessionsStore[sessionId];
  }
  
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(USER_DATA_KEY);
  sessionStorage.removeItem(USER_TYPE_KEY);
};

export const checkAuth = async (): Promise<{ isAuthenticated: boolean; user?: User }> => {
  if (!isBrowser) {
    return { isAuthenticated: false };
  }
  
  // Primary check: Use sessionStorage (persists across page loads)
  const userDataStr = sessionStorage.getItem(USER_DATA_KEY);
  const userRole = sessionStorage.getItem(USER_TYPE_KEY);
  const sessionId = sessionStorage.getItem(SESSION_KEY);
  
  // If we have user data in sessionStorage, use it (don't require mock store)
  if (userDataStr && userRole && sessionId) {
    try {
      const userData = JSON.parse(userDataStr);
      
      // Optional: Check expiration if stored in sessionStorage
      // For now, we'll trust sessionStorage and let it expire naturally
      // (sessionStorage clears when browser tab closes)
      
      return {
        isAuthenticated: true,
        user: userData,
      };
    } catch (e) {
      // If parsing fails, clear and return false
      sessionStorage.clear();
      return { isAuthenticated: false };
    }
  }
  
  // Fallback: Check mock store (for server-side or if sessionStorage is empty)
  if (sessionId) {
    const sessionsStore = getSessionsStore();
    const session: Session | null = sessionsStore[sessionId] || null;
    
    if (session) {
      // Check expiration
      if (session.expiresAt && Date.now() > session.expiresAt) {
        delete sessionsStore[sessionId];
        sessionStorage.clear();
        return { isAuthenticated: false };
      }
      
      // If session exists in store but not in sessionStorage, restore it
      if (!userDataStr) {
        // Try to get user data from the session
        // This shouldn't happen normally, but handle it gracefully
        return { isAuthenticated: false };
      }
    }
  }
  
  return { isAuthenticated: false };
};

export const getCurrentUser = (): User | null => {
  if (!isBrowser) return null;
  
  const userDataStr = sessionStorage.getItem(USER_DATA_KEY);
  if (userDataStr) {
    try {
      return JSON.parse(userDataStr);
    } catch (e) {
      return null;
    }
  }
  return null;
};

export const isAdmin = (): boolean => {
  if (!isBrowser) return false;
  return sessionStorage.getItem(USER_TYPE_KEY) === 'admin';
};

export const isCashier = (): boolean => {
  if (!isBrowser) return false;
  const role = sessionStorage.getItem(USER_TYPE_KEY);
  return role === 'cashier' || role === 'admin';
};

export const isStaff = (): boolean => {
  if (!isBrowser) return false;
  const role = sessionStorage.getItem(USER_TYPE_KEY);
  return role === 'staff' || role === 'cashier' || role === 'admin';
};

// Check if user has permission to access a route
export const hasRouteAccess = (path: string): boolean => {
  if (!isBrowser) return false;
  
  const role = sessionStorage.getItem(USER_TYPE_KEY) as UserRole | null;
  if (!role) return false;
  
  // Admin has full access
  if (role === 'admin') return true;
  
  // Define allowed routes per role
  const allowedRoutes: Record<Exclude<UserRole, 'admin'>, string[]> = {
    cashier: [
      '/admin/cashier',
      '/admin/orders',
      '/admin/tables',
      '/admin/rooms',
      '/admin/room-orders',
      '/admin/staff-menu',
    ],
    staff: [
      '/admin/staff-menu',
      '/admin/orders',
    ],
  };
  
  const routes = allowedRoutes[role] || [];
  return routes.some(route => path.startsWith(route));
};

// Get user role label
export const getRoleLabel = (role: UserRole): string => {
  switch (role) {
    case 'admin': return 'مدير';
    case 'cashier': return 'كاشير';
    case 'staff': return 'موظف';
    default: return 'مستخدم';
  }
};
