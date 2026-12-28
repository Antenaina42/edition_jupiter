import { z } from "zod";

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(2, "Prénom requis (min. 2 caractères)").max(80),
    lastName: z.string().trim().min(2, "Nom requis (min. 2 caractères)").max(80),
    email: z.string().trim().email("Adresse email invalide").toLowerCase(),
    phone: z
      .string()
      .trim()
      .min(8, "Numéro de téléphone invalide")
      .max(25)
      .regex(/^[+0-9\s()-]+$/, "Format de téléphone invalide"),
    password: z
      .string()
      .min(8, "Le mot de passe doit contenir au moins 8 caractères")
      .max(128),
    confirmPassword: z
      .string()
      .min(1, "Veuillez confirmer votre mot de passe")
      .max(128),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Adresse email invalide").toLowerCase(),
  password: z.string().min(1, "Mot de passe requis").max(128),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Adresse email invalide").toLowerCase(),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(16, "Jeton invalide"),
    password: z.string().min(8, "Minimum 8 caractères").max(128),
    confirmPassword: z
      .string()
      .min(1, "Veuillez confirmer votre nouveau mot de passe")
      .max(128),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  });

export const profileUpdateSchema = z.object({
  firstName: z.string().trim().min(2).max(80),
  lastName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(8).max(25),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Mot de passe actuel requis"),
    newPassword: z.string().min(8, "Minimum 8 caractères").max(128),
    confirmNewPassword: z
      .string()
      .min(1, "Veuillez confirmer le nouveau mot de passe")
      .max(128),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Les nouveaux mots de passe ne correspondent pas.",
    path: ["confirmNewPassword"],
  });

export const bookPayloadSchema = z.object({
  title: z.string().trim().min(1, "Titre requis").max(220),
  slug: z.string().trim().min(1).max(240).optional(),
  subtitle: z.string().trim().max(255).nullable().optional(),
  authorName: z.string().trim().min(1, "Auteur requis").max(160),
  categoryId: z.string().min(1, "Catégorie requise"),
  publisher: z.string().trim().max(160).default("Maison d'Édition Jupiter"),
  isbn: z.string().trim().max(40).nullable().optional(),
  language: z.string().trim().max(60).default("Français"),
  pages: z.coerce.number().int().positive().max(10000).nullable().optional(),
  format: z.string().trim().max(80).nullable().optional(),
  publishedDate: z.string().nullable().optional(),
  shortDescription: z.string().trim().max(500).nullable().optional(),
  description: z.string().trim().max(20000).nullable().optional(),
  purchasePriceMinor: z.coerce.number().int().min(0).nullable().optional(),
  priceMinor: z.coerce.number().int().min(0).nullable().optional(),
  promoPriceMinor: z.coerce.number().int().min(0).nullable().optional(),
  manageStock: z.boolean().default(false),
  stockQty: z.coerce.number().int().min(0).default(0),
  lowStockThreshold: z.coerce.number().int().min(0).default(5),
  coverImageUrl: z.string().trim().min(1, "Image de couverture requise").max(500),
  coverSpreadUrl: z.string().trim().max(500).nullable().optional(),
  spineImageUrl: z.string().trim().max(500).nullable().optional(),
  backCoverImageUrl: z.string().trim().max(500).nullable().optional(),
  galleryUrls: z.array(z.string().trim().max(500)).optional(),
  previewPdfUrl: z.string().trim().max(500).nullable().optional(),
  catalogType: z
    .enum(["JUPITER_EDITION", "LIBRARY_SELECTION"])
    .default("LIBRARY_SELECTION"),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("PUBLISHED"),
  isFeatured: z.boolean().default(false),
  isDemo: z.boolean().default(false),
  priceVerified: z.boolean().default(true),
  seoTitle: z.string().trim().max(180).nullable().optional(),
  seoDescription: z.string().trim().max(320).nullable().optional(),
  customFields: z.record(z.string(), z.unknown()).nullable().optional(),
});

export const categoryPayloadSchema = z.object({
  name: z.string().trim().min(2, "Nom requis").max(120),
  slug: z.string().trim().min(1).max(140).optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  imageUrl: z.string().trim().max(500).nullable().optional(),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const checkoutSchema = z.object({
  customerFirstName: z.string().trim().min(2, "Prénom requis").max(80),
  customerLastName: z.string().trim().min(2, "Nom requis").max(80),
  customerEmail: z.string().trim().email("Email invalide").toLowerCase(),
  customerPhone: z.string().trim().min(8, "Téléphone requis").max(25),
  shippingAddress: z.string().trim().min(4, "Adresse requise").max(300),
  shippingCity: z.string().trim().min(2, "Ville requise").max(100),
  shippingRegion: z.string().trim().min(2, "Région requise").max(100),
  deliveryNotes: z.string().trim().max(600).optional(),
  deliveryZoneId: z.string().min(1, "Mode de livraison requis"),
  paymentMethod: z.enum([
    "MVOLA",
    "ORANGE_MONEY",
    "AIRTEL_MONEY",
    "CARD_HOSTED",
    "STRIPE_CARD",
  ]),
  payerPhone: z.string().trim().max(25).optional(),
  couponCode: z.string().trim().max(60).optional(),
  idempotencyKey: z.string().min(8).max(128),
  items: z
    .array(
      z.object({
        bookId: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(50),
      })
    )
    .min(1, "Le panier est vide"),
});

export const couponSchema = z.object({
  code: z.string().trim().min(3).max(40).toUpperCase(),
  description: z.string().trim().max(300).nullable().optional(),
  discountType: z.enum(["PERCENTAGE", "FIXED"]),
  discountValue: z.coerce.number().int().positive(),
  minOrderMinor: z.coerce.number().int().min(0).default(0),
  maxUses: z.coerce.number().int().positive().nullable().optional(),
  startsAt: z.string().nullable().optional(),
  endsAt: z.string().nullable().optional(),
  applicableBookIds: z.array(z.string()).nullable().optional(),
  isActive: z.boolean().default(true),
});

export const deliveryZoneSchema = z.object({
  name: z.string().trim().min(2).max(120),
  zoneType: z.enum(["ANTANANARIVO", "PERIPHERY", "PROVINCE", "PICKUP", "OTHER"]),
  city: z.string().trim().max(120).nullable().optional(),
  feeMinor: z.coerce.number().int().min(0),
  estimatedDelay: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).nullable().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Nom requis").max(120),
  email: z.string().trim().email("Email invalide").toLowerCase(),
  phone: z.string().trim().max(25).optional(),
  subject: z.string().trim().min(3, "Sujet requis").max(180),
  message: z.string().trim().min(10, "Message trop court").max(4000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Adresse email invalide").toLowerCase(),
  source: z.string().trim().max(60).default("footer"),
});

export const stockAdjustmentSchema = z.object({
  bookId: z.string().min(1),
  type: z.enum(["IN", "OUT", "ADJUSTMENT"]),
  quantity: z.coerce.number().int(),
  reason: z.string().trim().min(2, "Motif requis").max(300),
});

export function validateMalagasyPhone(phone: string): string {
  const digits = phone.replace(/[\s\-()]/g, "");
  if (digits.startsWith("+261")) {
    return "0" + digits.slice(4);
  }
  if (digits.startsWith("261") && digits.length >= 12) {
    return "0" + digits.slice(3);
  }
  return digits;
}
