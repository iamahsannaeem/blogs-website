export const roles = ["SUPER_ADMIN", "ADMIN", "EDITOR", "WRITER", "VIEWER"] as const;
export type Role = (typeof roles)[number];

export const canManageUsers = (role: Role) => role === "SUPER_ADMIN" || role === "ADMIN";
export const canWrite = (role: Role) => ["SUPER_ADMIN", "ADMIN", "EDITOR", "WRITER"].includes(role);
export const canPublish = (role: Role) => ["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(role);
export const canAssignRole = (actor: Role, target: Role) =>
  actor === "SUPER_ADMIN" || (actor === "ADMIN" && ["EDITOR", "WRITER", "VIEWER"].includes(target));
