/* -------------------------------------------------------
    | FULLSTACK TEAM | NODEJS / EXPRESS |
------------------------------------------------------- */
// RBAC: Role-Based Access Control
// A user has one role, a role has permissions, routes check permissions (not roles).

export const ROLES = ["admin", "staff", "user"] as const;

export type Role = (typeof ROLES)[number];

export type Action = "read" | "create" | "update" | "delete";

export type Resource =
  | "brands"
  | "categories"
  | "firms"
  | "products"
  | "purchases"
  | "sales"
  | "users"
  | "tokens";

// "action:resource", for example "delete:users". TypeScript catches spelling mistakes.
export type Permission = `${Action}:${Resource}`;

const userPermissions: Permission[] = [
  "read:brands",
  "read:categories",
  "read:firms",
  "read:products",
  "read:purchases",
  "read:sales",
];

// Staff has everything a user has, and more.
const staffPermissions: Permission[] = [
  ...userPermissions,
  "create:categories",
  "update:categories",
  "create:firms",
  "update:firms",
  "create:products",
  "update:products",
  "create:purchases",
  "update:purchases",
  "create:sales",
  "update:sales",
];

const adminPermissions: Permission[] = [
  ...staffPermissions,
  "create:brands",
  "update:brands",
  "delete:brands",
  "delete:categories",
  "delete:firms",
  "delete:products",
  "delete:purchases",
  "delete:sales",
  "read:users",
  "create:users",
  "update:users",
  "delete:users",
  "read:tokens",
  "create:tokens",
  "update:tokens",
  "delete:tokens",
];

export const ROLE_PERMISSIONS: Readonly<Record<Role, readonly Permission[]>> = {
  admin: adminPermissions,
  staff: staffPermissions,
  user: userPermissions,
};

export const isRole = (value: unknown): value is Role => ROLES.some((role) => role === value);

// An unknown role gets no permissions.
export const getPermissions = (role: unknown): readonly Permission[] =>
  isRole(role) ? ROLE_PERMISSIONS[role] : [];

export const hasPermission = (role: unknown, permission: Permission): boolean =>
  getPermissions(role).includes(permission);
