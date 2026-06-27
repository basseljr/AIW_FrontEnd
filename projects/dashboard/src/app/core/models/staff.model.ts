// ── Staff Member ───────────────────────────────────────────────────────────────

export type StaffRole = 'owner' | 'manager' | 'staff' | 'driver' | 'kitchen' | 'accountant';

export type StaffPermissionKey =
  | 'view_orders'
  | 'manage_orders'
  | 'view_menu'
  | 'edit_menu'
  | 'view_customers'
  | 'manage_customers'
  | 'view_analytics'
  | 'manage_settings';

export const STAFF_PERMISSION_KEYS: ReadonlyArray<StaffPermissionKey> = [
  'view_orders',
  'manage_orders',
  'view_menu',
  'edit_menu',
  'view_customers',
  'manage_customers',
  'view_analytics',
  'manage_settings',
];

/** Default permission matrix per role — used to auto-fill the dialog. */
export const ROLE_DEFAULT_PERMISSIONS: Readonly<Record<StaffRole, ReadonlyArray<StaffPermissionKey>>> = {
  owner: [
    'view_orders', 'manage_orders', 'view_menu', 'edit_menu',
    'view_customers', 'manage_customers', 'view_analytics', 'manage_settings',
  ],
  manager: [
    'view_orders', 'manage_orders', 'view_menu', 'edit_menu',
    'view_customers', 'manage_customers', 'view_analytics',
  ],
  staff: ['view_orders', 'manage_orders'],
  kitchen: ['view_orders'],
  driver: ['view_orders'],
  accountant: ['view_orders', 'view_customers', 'view_analytics'],
};

export interface StaffMember {
  userId: string;
  fullName: string;
  email: string;
  roleKey: StaffRole;
  isActive: boolean;
  lastLoginAt: string | null;
  branchId?: string | null;
  customPermissions?: string[];
}

// ── Invite Staff Request ───────────────────────────────────────────────────────

export interface InviteStaffRequest {
  fullName: string;
  email: string;
  password: string;
  roleKey: StaffRole;
}

// ── Update Status Request ──────────────────────────────────────────────────────

export interface UpdateStaffStatusRequest {
  isActive: boolean;
}

export interface UpdateStaffRolePayload {
  role: StaffRole;
  branchId: string | null;
  customPermissions: StaffPermissionKey[] | null;
}
