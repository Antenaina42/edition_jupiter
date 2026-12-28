export const JUPITER_BRAND = {
  name: "Maison d'Édition Jupiter",
  shortName: "JUPITER",
  tagline: "Impact. Innovative. Intellectual.",
  motto: "Chaque livre ouvre un nouvel univers.",
  heroTitle: "UN UNIVERS À DÉCOUVRIR. DES HISTOIRES À VIVRE.",
  heroDescription:
    "Bienvenue chez Maison d'Édition Jupiter. Découvrez une sélection de livres, de connaissances et d'histoires qui nourrissent votre imagination et élargissent vos horizons.",
  email: "maisondeditionjupiter@gmail.com",
  phonePrimary: "034 87 737 15",
  phoneSecondary: "032 51 278 80",
  address: "Lot VB II 1032, Malaza Tanjombato, Madagascar",
  social: {
    facebook: "Maison d'édition Jupiter",
    tiktok: "jupiter.korean.re",
    instagram: "jupiter_head_art",
  },
  currency: "MGA",
  currencySymbol: "Ar",
} as const;

export const JUPITER_COLORS = {
  violet: "#A77CC3",
  lavender: "#B9A1E6",
  rose: "#E6A6C8",
  white: "#FFFFFF",
  lightGray: "#F5F4F8",
  textPrimary: "#24212B",
} as const;

export const ROLE_CODES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  GESTIONNAIRE: "GESTIONNAIRE",
  CUSTOMER: "CUSTOMER",
} as const;

export type RoleCode = (typeof ROLE_CODES)[keyof typeof ROLE_CODES];

export const ADMIN_ROLE_CODES: RoleCode[] = [
  ROLE_CODES.SUPER_ADMIN,
  ROLE_CODES.ADMIN,
  ROLE_CODES.GESTIONNAIRE,
];

export const PERMISSIONS = {
  DASHBOARD_VIEW: "dashboard.view",
  BOOKS_READ: "books.read",
  BOOKS_WRITE: "books.write",
  BOOKS_DELETE: "books.delete",
  CATEGORIES_MANAGE: "categories.manage",
  ORDERS_READ: "orders.read",
  ORDERS_UPDATE: "orders.update",
  STOCK_MANAGE: "stock.manage",
  CUSTOMERS_READ: "customers.read",
  PROMOTIONS_MANAGE: "promotions.manage",
  DELIVERY_MANAGE: "delivery.manage",
  CONTENT_MANAGE: "content.manage",
  SETTINGS_MANAGE: "settings.manage",
  ADMINS_MANAGE: "admins.manage",
} as const;

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_PERMISSIONS_MAP: Record<RoleCode, PermissionCode[]> = {
  SUPER_ADMIN: Object.values(PERMISSIONS),
  ADMIN: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.BOOKS_READ,
    PERMISSIONS.BOOKS_WRITE,
    PERMISSIONS.BOOKS_DELETE,
    PERMISSIONS.CATEGORIES_MANAGE,
    PERMISSIONS.ORDERS_READ,
    PERMISSIONS.ORDERS_UPDATE,
    PERMISSIONS.STOCK_MANAGE,
    PERMISSIONS.CUSTOMERS_READ,
    PERMISSIONS.PROMOTIONS_MANAGE,
    PERMISSIONS.DELIVERY_MANAGE,
    PERMISSIONS.CONTENT_MANAGE,
  ],
  GESTIONNAIRE: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.BOOKS_READ,
    PERMISSIONS.BOOKS_WRITE,
    PERMISSIONS.CATEGORIES_MANAGE,
    PERMISSIONS.STOCK_MANAGE,
  ],
  CUSTOMER: [],
};

export const BOOK_CATALOG_TYPES = {
  JUPITER_EDITION: "JUPITER_EDITION",
  LIBRARY_SELECTION: "LIBRARY_SELECTION",
} as const;

export type BookCatalogTypeCode =
  (typeof BOOK_CATALOG_TYPES)[keyof typeof BOOK_CATALOG_TYPES];

export const CATALOG_TYPE_LABELS: Record<BookCatalogTypeCode, string> = {
  JUPITER_EDITION: "Éditions Jupiter",
  LIBRARY_SELECTION: "Sélection Librairie",
};

export const CATALOG_TYPE_SHORT_LABELS: Record<BookCatalogTypeCode, string> = {
  JUPITER_EDITION: "Édition Jupiter",
  LIBRARY_SELECTION: "Librairie",
};

export const CATALOG_TYPE_DESCRIPTIONS: Record<BookCatalogTypeCode, string> = {
  JUPITER_EDITION:
    "Ouvrage officiellement édité et publié par Maison d'Édition Jupiter.",
  LIBRARY_SELECTION:
    "Ouvrage d'un autre éditeur sélectionné et vendu dans notre librairie.",
};

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING_PAYMENT: "En attente de paiement",
  PAYMENT_CONFIRMED: "Paiement confirmé",
  PREPARING: "En préparation",
  SHIPPED: "Expédiée",
  DELIVERED: "Livrée",
  CANCELLED: "Annulée",
  REFUNDED: "Remboursée",
};

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  PENDING: "En attente",
  SUCCESS: "Payée",
  FAILED: "Échouée",
  CANCELLED: "Annulée",
  REFUNDED: "Remboursée",
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  MVOLA: "MVola",
  ORANGE_MONEY: "Orange Money",
  AIRTEL_MONEY: "Airtel Money",
  CARD_HOSTED: "Carte Bancaire Visa / MasterCard (Papi)",
  STRIPE_CARD: "Visa / MasterCard (Stripe)",
};

export function formatMGA(amountMinor: number | null | undefined): string {
  if (amountMinor === null || amountMinor === undefined) {
    return "Tarif à définir";
  }
  return `${new Intl.NumberFormat("fr-FR").format(amountMinor)} Ar`;
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getAvailableBookQuantity(book: {
  manageStock?: boolean | null;
  stockQty: number;
  reservedQty: number;
}): number {
  return book.manageStock ? Math.max(0, book.stockQty - book.reservedQty) : 99;
}

export function isBookInStock(book: {
  manageStock?: boolean | null;
  stockQty: number;
  reservedQty: number;
}): boolean {
  return !book.manageStock || book.stockQty - book.reservedQty > 0;
}

export function isCompactDemoCover(
  coverImageUrl: string,
  isDemo?: boolean | null
): boolean {
  return (
    coverImageUrl !== "/uploads/books/demo-sandbox-jupiter.webp" &&
    (coverImageUrl.startsWith("/uploads/books/demo-") || Boolean(isDemo))
  );
}
