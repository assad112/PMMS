// Firebase database imports removed - using mock data services
import { RESTAURANT_ID } from './firebase/config';
import { getWorkers, createWorker, updateWorker, deleteWorker } from './firebase/database';

// Types
export type EmployeeRole = 'staff' | 'cashier' | 'admin';

export interface Employee {
  id: string;
  uid?: string; // Firebase Auth UID
  fullName: string;
  username: string;
  email?: string;
  role: EmployeeRole;
  isActive: boolean;
  phone?: string;
  position?: string;
  createdAt: string;
  updatedAt?: string;
  lastLoginAt?: string;
  createdBy?: string;
  permissions?: string[];
}

export interface CreateEmployeeData {
  fullName: string;
  username: string;
  password: string;
  role: EmployeeRole;
  phone?: string;
  position?: string;
}

export interface UpdateEmployeeData {
  fullName?: string;
  role?: EmployeeRole;
  isActive?: boolean;
  phone?: string;
  position?: string;
}

// Role labels and colors
export const ROLE_CONFIG: Record<EmployeeRole, { 
  label: string; 
  color: string; 
  bgColor: string;
  description: string;
  permissions: string[];
}> = {
  admin: {
    label: 'مدير',
    color: '#dc2626',
    bgColor: 'rgba(220, 38, 38, 0.1)',
    description: 'صلاحيات كاملة للنظام',
    permissions: ['all'],
  },
  cashier: {
    label: 'كاشير',
    color: '#6366f1',
    bgColor: 'rgba(99, 102, 241, 0.1)',
    description: 'الوصول إلى الكاشير ونقطة البيع',
    permissions: ['cashier', 'orders', 'tables', 'rooms'],
  },
  staff: {
    label: 'موظف',
    color: '#22c55e',
    bgColor: 'rgba(34, 197, 94, 0.1)',
    description: 'الوصول إلى منيو الموظفين فقط',
    permissions: ['staff-menu', 'orders'],
  },
};

// Database paths removed - using mock data services

// Normalize role (for backward compatibility with old 'worker' role)
const normalizeRole = (role: string | undefined): EmployeeRole => {
  if (!role) return 'staff';
  if (role === 'worker') return 'staff';
  if (role === 'admin' || role === 'cashier' || role === 'staff') return role;
  return 'staff';
};

// Get all employees
export const getEmployees = async (): Promise<Employee[]> => {
  const workers = await getWorkers();

  return workers.map((employee: any) => ({
    id: employee.id,
      uid: employee.uid || employee.id,
      fullName: employee.name || employee.fullName || '',
      username: employee.username || '',
      email: employee.email,
      role: normalizeRole(employee.role),
      isActive: employee.active !== false && employee.isActive !== false,
      phone: employee.phone,
      position: employee.position,
      createdAt: employee.createdAt || new Date().toISOString(),
      updatedAt: employee.updatedAt,
      lastLoginAt: employee.lastLoginAt,
      createdBy: employee.createdBy,
      permissions: employee.permissions,
    }))
    .sort((a, b) => a.fullName.localeCompare(b.fullName, 'ar'));
};

// Get employee by ID
export const getEmployee = async (employeeId: string): Promise<Employee | null> => {
  const worker = await getWorkers();
  const employee = worker.find(w => w.id === employeeId);
  if (!employee) return null;
  
  return {
    id: employeeId,
    uid: (employee as any).uid || employeeId,
    fullName: employee.name || (employee as any).fullName || '',
    username: employee.username || '',
    email: (employee as any).email,
    role: normalizeRole(employee.role),
    isActive: employee.active !== false,
    phone: employee.phone,
    position: employee.position,
    createdAt: (employee as any).createdAt || new Date().toISOString(),
    updatedAt: (employee as any).updatedAt,
    lastLoginAt: (employee as any).lastLoginAt,
    createdBy: (employee as any).createdBy,
    permissions: (employee as any).permissions,
  };
};

// Check if username exists
export const checkUsernameExists = async (username: string): Promise<boolean> => {
  const employees = await getEmployees();
  return employees.some(e => e.username.toLowerCase() === username.toLowerCase());
};

// Create employee (without Firebase Auth - for simple username/password)
export const createEmployee = async (
  data: CreateEmployeeData,
  createdBy: string
): Promise<string> => {
  // Check username uniqueness
  const exists = await checkUsernameExists(data.username);
  if (exists) {
    throw new Error('اسم المستخدم مستخدم بالفعل');
  }

  const employeeId = await createWorker({
    name: data.fullName,
    username: data.username,
    password: data.password, // In production, hash this
    role: data.role as any,
    active: true,
    phone: data.phone,
    position: data.position || getRolePosition(data.role),
    restaurantId: RESTAURANT_ID,
    permissions: ROLE_CONFIG[data.role].permissions as any,
  });
  return employeeId;
};

// Update employee
export const updateEmployee = async (
  employeeId: string,
  data: UpdateEmployeeData
): Promise<void> => {
  const updates: any = {
    ...data,
    updatedAt: new Date().toISOString(),
  };

  if (data.fullName) {
    updates.name = data.fullName;
  }

  if (data.role) {
    updates.permissions = ROLE_CONFIG[data.role].permissions;
    updates.position = data.position || getRolePosition(data.role);
  }

  if (data.isActive !== undefined) {
    updates.active = data.isActive;
  }

  await updateWorker(employeeId, updates);
};

// Toggle employee active status
export const toggleEmployeeStatus = async (
  employeeId: string,
  isActive: boolean
): Promise<void> => {
  await updateWorker(employeeId, {
    isActive,
    active: isActive,
  } as any);
};

// Delete employee
export const deleteEmployee = async (employeeId: string): Promise<void> => {
  await deleteWorker(employeeId);
};

// Reset password
export const resetEmployeePassword = async (
  employeeId: string,
  newPassword: string
): Promise<void> => {
  await updateWorker(employeeId, {
    password: newPassword, // In production, hash this
  } as any);
};

// Get default position based on role
const getRolePosition = (role: EmployeeRole): string => {
  switch (role) {
    case 'admin': return 'مدير';
    case 'cashier': return 'كاشير';
    case 'staff': return 'نادل';
    default: return 'موظف';
  }
};

// Authenticate employee (for login)
export const authenticateEmployee = async (
  username: string,
  password: string
): Promise<Employee | null> => {
  const workers = await getWorkers();

  for (const employee of workers) {
    if (
      employee.username === username &&
      employee.password === password &&
      (employee.active !== false)
    ) {
      // Update last login
      await updateWorker(employee.id, {
        lastLoginAt: new Date().toISOString(),
      } as any);

      return {
        id: employee.id,
        uid: (employee as any).uid || employee.id,
        fullName: employee.name || (employee as any).fullName || '',
        username: employee.username,
        role: normalizeRole(employee.role),
        isActive: true,
        createdAt: (employee as any).createdAt,
        permissions: (employee as any).permissions,
      };
    }
  }

  return null;
};

// Check if user has permission
export const hasPermission = (
  role: EmployeeRole,
  requiredPermission: string
): boolean => {
  const roleConfig = ROLE_CONFIG[role];
  if (roleConfig.permissions.includes('all')) return true;
  return roleConfig.permissions.includes(requiredPermission);
};

// Get allowed routes for role
export const getAllowedRoutes = (role: EmployeeRole): string[] => {
  switch (role) {
    case 'admin':
      return ['/admin', '/admin/*'];
    case 'cashier':
      return ['/admin/cashier', '/admin/orders', '/admin/tables', '/admin/rooms', '/admin/room-orders'];
    case 'staff':
      return ['/admin/staff-menu', '/admin/orders'];
    default:
      return [];
  }
};

// Check if route is allowed for role
export const isRouteAllowed = (role: EmployeeRole, path: string): boolean => {
  if (role === 'admin') return true;
  
  const allowedRoutes = getAllowedRoutes(role);
  return allowedRoutes.some(route => {
    if (route.endsWith('/*')) {
      return path.startsWith(route.replace('/*', ''));
    }
    return path === route;
  });
};

