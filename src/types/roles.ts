export type UserRole = "founder" | "admin" | "moderator" | "publisher" | "student";

export interface RoleDefinition {
  key: UserRole;
  label: string;
  level: number;
  permissions: string[];
}

export const ROLE_HIERARCHY: Record<UserRole, RoleDefinition> = {
  founder: {
    key: "founder",
    label: "Kurucu",
    level: 100,
    permissions: [
      "Tüm sistem yetkileri",
      "Admin ve Yönetici atama/kaldırma",
      "Şehir ve kategori yönetimi",
      "İlan onaylama, düzenleme ve silme",
      "Yorum moderasyonu",
    ],
  },
  admin: {
    key: "admin",
    label: "Admin",
    level: 80,
    permissions: [
      "Yönetici, Yayınlayıcı ve Öğrenci rollerini düzenleme",
      "İlan onaylama, düzenleme ve silme",
      "Yorum moderasyonu",
      "Pilot şehir içerik yönetimi",
    ],
  },
  moderator: {
    key: "moderator",
    label: "Yönetici",
    level: 60,
    permissions: [
      "Bekleyen ilanları onaylama veya reddetme",
      "Uygunsuz yorumları kaldırma",
      "Şikayet edilen ilanları inceleme",
    ],
  },
  publisher: {
    key: "publisher",
    label: "Yayınlayıcı",
    level: 40,
    permissions: [
      "Doğrudan onaylı ilan yayınlama",
      "Kendi ilanlarını düzenleme ve arşivleme",
      "Favori ve yorum yapma",
    ],
  },
  student: {
    key: "student",
    label: "Öğrenci",
    level: 20,
    permissions: [
      "İlan ekleme (yönetici onayına düşer)",
      "Favori listesi oluşturma",
      "Yurt, ev ve iş yerlerine yorum ve puan ekleme",
    ],
  },
};

export function hasMinimumRole(userRole: UserRole, requiredRole: UserRole): boolean {
  return ROLE_HIERARCHY[userRole].level >= ROLE_HIERARCHY[requiredRole].level;
}
