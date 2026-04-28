export type RoleLike = string | { authority?: string; name?: string } | null | undefined;

export function normalizeRole(role: string | null | undefined): string {
  return (role ?? '').replace('ROLE_', '').toUpperCase();
}

export function getPrimaryRole(roles?: RoleLike[]): string {
  if (!roles?.length) return 'UTILISATEUR';

  const firstRole = roles[0];
  if (typeof firstRole === 'string') {
    return normalizeRole(firstRole) || 'UTILISATEUR';
  }

  const rawRole = firstRole?.authority ?? firstRole?.name;
  return normalizeRole(rawRole) || 'UTILISATEUR';
}

export function getRoleLabel(roles?: RoleLike[]): string {
  const role = getPrimaryRole(roles);

  if (role.includes('MENTOR')) return 'Mentor';
  if (role.includes('NOVICE')) return 'Novice';
  if (role.includes('ADMIN')) return 'Administrateur';

  return role;
}
