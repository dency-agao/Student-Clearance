import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import yaml from "js-yaml";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let rolesCache = null;

export const loadRoles = () => {
  if (rolesCache) return rolesCache;

  const rolesPath = path.resolve(__dirname, "../roles.yaml");
  const fileContents = fs.readFileSync(rolesPath, "utf8");
  const parsed = yaml.load(fileContents);
  rolesCache = parsed.roles;
  return rolesCache;
};

export const getPermissionsForRole = (role) => {
  const roles = loadRoles();
  if (!roles[role]) return [];
  return roles[role].permissions || [];
};

export const hasPermission = (role, permission) => {
  const permissions = getPermissionsForRole(role);
  return permissions.includes("*") || permissions.includes(permission);
};

export const getAllRoles = () => {
  const roles = loadRoles();
  return Object.keys(roles);
};
