// Roles and what each one may do in the admin panel. To change who can do what, edit ROLES below:
// every admin page and every save action checks these lists on the server.
export const PERMS = {
  "orders.view": "See orders",
  "orders.manage": "Add orders and change their status",
  "leads.view": "See quote requests and messages",
  "leads.manage": "Add quote requests and change the status of quotes and messages",
  "products.view": "See products",
  "products.manage": "Add and edit products",
  "alerts.manage": "See alert settings and send test alerts",
  "users.manage": "Add staff logins and change roles",
} as const;
export type Perm = keyof typeof PERMS;

const ALL = Object.keys(PERMS) as Perm[];

export const ROLES = {
  owner: { label: "Owner", about: "Everything, including staff logins and roles.", perms: ALL },
  manager: { label: "Manager", about: "Everything except staff logins and roles.", perms: ALL.filter((p) => p !== "users.manage") },
  sales: { label: "Sales", about: "Orders, quote requests and messages. Can look at products but not change them.", perms: ["orders.view", "orders.manage", "leads.view", "leads.manage", "products.view"] },
  catalog: { label: "Product editor", about: "Adds and edits products only. Cannot see orders or customers.", perms: ["products.view", "products.manage"] },
  viewer: { label: "Viewer", about: "Can look at orders, quotes, messages and products. Cannot change anything.", perms: ["orders.view", "leads.view", "products.view"] },
} as const satisfies Record<string, { label: string; about: string; perms: readonly Perm[] }>;

export type Role = keyof typeof ROLES;
export const ROLE_KEYS = Object.keys(ROLES) as Role[];
export const isRole = (v: string): v is Role => v in ROLES;
export const can = (role: string, perm: Perm): boolean => isRole(role) && (ROLES[role].perms as readonly Perm[]).includes(perm);
export const roleLabel = (role: string) => (isRole(role) ? ROLES[role].label : role);
