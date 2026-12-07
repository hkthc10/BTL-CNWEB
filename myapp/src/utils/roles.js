export const ROLES = {
  USER: 0,
  COLLABORATOR: 1,
  ADMIN: 2,
};

export const PRODUCT_CATEGORIES = [
  'Laptop',
  'Âm thanh',
  'Màn hình',
  'Phụ kiện',
  'Thiết bị đeo',
  'Điện thoại',
  'Khác',
];

export const INQUIRY_TYPES = [
  'Tài trợ sản phẩm nổi bật',
  'Gửi sản phẩm đánh giá độc lập',
  'Hợp tác tiếp thị liên kết (Affiliate)',
  'Quảng cáo thương hiệu',
];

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
    src.startsWith('/') ||
    src.startsWith('blob:')
  ) {
    return src;
  }
  return `data:image/png;base64,${src}`;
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

export function formatPrice(price) {
  const num = Number(price || 0);
  if (!num || num <= 0) return 'Liên hệ / Đang cập nhật';
  return `${num.toLocaleString('vi-VN')} ₫`;
}

export function parseSpecs(specsText) {
  if (!specsText || typeof specsText !== 'string') return [];
  return specsText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf(':');
      if (idx === -1) return { label: 'Thông số', value: line };
      return {
        label: line.slice(0, idx).trim(),
        value: line.slice(idx + 1).trim(),
      };
    });
}
