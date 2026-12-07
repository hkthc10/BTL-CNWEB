export const ROLES = {
  USER: 0,
  COLLABORATOR: 1,
  ADMIN: 2,
};

export function getRoleLabel(rank) {
  switch (Number(rank)) {
    case ROLES.ADMIN:
      return 'Admin';
    case ROLES.COLLABORATOR:
      return 'Cộng tác viên';
    default:
      return 'Người dùng';
  }
}

export function getRoleBadgeClass(rank) {
  switch (Number(rank)) {
    case ROLES.ADMIN:
      return 'badge text-bg-danger';
    case ROLES.COLLABORATOR:
      return 'badge text-bg-warning';
    default:
      return 'badge text-bg-secondary';
  }
}

export function isAdmin(user) {
  return Number(user?.rank) === ROLES.ADMIN;
}

export function isCollaborator(user) {
  return Number(user?.rank) === ROLES.COLLABORATOR;
}

export function canManageProducts(user) {
  return Number(user?.rank) >= ROLES.COLLABORATOR;
}

export function canDeleteProduct(user) {
  return Number(user?.rank) === ROLES.ADMIN;
}

export function canManageUsers(user) {
  return Number(user?.rank) === ROLES.ADMIN;
}

export function formatImageSrc(src) {
  if (!src) return '';
  if (
    src.startsWith('data:') ||
    src.startsWith('http://') ||
    src.startsWith('https://') ||
    src.startsWith('blob:')
  ) {
    return src;
  }
  // Chỉ coi là đường dẫn tệp cục bộ nếu bắt đầu bằng '/' nhưng KHÔNG phải ảnh JPEG Base64 (/9j/...)
  if (src.startsWith('/') && !src.startsWith('/9j/') && src.length < 260) {
    return src;
  }
  let mime = 'image/png';
  if (src.startsWith('/9j/')) mime = 'image/jpeg';
  else if (src.startsWith('R0lGOD')) mime = 'image/gif';
  else if (src.startsWith('UklGR')) mime = 'image/webp';
  else if (src.startsWith('PHN2Zy')) mime = 'image/svg+xml';
  return `data:${mime};base64,${src}`;
}

export function formatDate(dateValue) {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}
