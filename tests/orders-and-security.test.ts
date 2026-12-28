import { describe, it, expect } from "vitest";
import { calculateCouponDiscount, getEffectiveBookPrice } from "@/lib/orders";
import { signOrderAccessToken, verifyOrderAccessToken } from "@/lib/order-access";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  passwordChangeSchema,
  registerSchema,
  resetPasswordSchema,
  validateMalagasyPhone,
} from "@/lib/validation";
import {
  getAvailableBookQuantity,
  isBookInStock,
  isCompactDemoCover,
  PERMISSIONS,
  ROLE_PERMISSIONS_MAP,
} from "@/lib/constants";

describe("Orders, Coupons, RBAC & Security Helpers", () => {
  it("calcule correctement le prix effectif d'un livre (promo, normal, démo non tarifé)", () => {
    expect(
      getEffectiveBookPrice({
        priceMinor: 25000,
        promoPriceMinor: 19000,
        priceVerified: true,
      })
    ).toBe(19000);

    expect(
      getEffectiveBookPrice({
        priceMinor: 25000,
        promoPriceMinor: null,
        priceVerified: true,
      })
    ).toBe(25000);

    expect(
      getEffectiveBookPrice({
        priceMinor: null,
        promoPriceMinor: null,
        priceVerified: false,
      })
    ).toBeNull();
  });

  it("valide et calcule correctement les codes promotionnels", () => {
    const resPct = calculateCouponDiscount({
      coupon: {
        discountType: "PERCENTAGE",
        discountValue: 15,
        minOrderMinor: 10000,
        maxUses: 10,
        usedCount: 2,
        startsAt: null,
        endsAt: null,
        applicableBookIds: null,
        isActive: true,
      },
      items: [{ bookId: "b1", lineTotalMinor: 20000 }],
      subtotalMinor: 20000,
    });
    expect(resPct.valid).toBe(true);
    expect(resPct.discountMinor).toBe(3000);

    const resBelowMin = calculateCouponDiscount({
      coupon: {
        discountType: "FIXED",
        discountValue: 5000,
        minOrderMinor: 30000,
        maxUses: null,
        usedCount: 0,
        startsAt: null,
        endsAt: null,
        applicableBookIds: null,
        isActive: true,
      },
      items: [{ bookId: "b1", lineTotalMinor: 15000 }],
      subtotalMinor: 15000,
    });
    expect(resBelowMin.valid).toBe(false);
  });

  it("signe et vérifie les jetons d'accès commande sans possibilité de falsification", () => {
    const token = signOrderAccessToken("JUP-2026-00042-ABCD");
    expect(verifyOrderAccessToken(token, "JUP-2026-00042-ABCD")).toBe(true);
    expect(verifyOrderAccessToken(token, "JUP-2026-00043-XXXX")).toBe(false);
    expect(verifyOrderAccessToken("tampered.token", "JUP-2026-00042-ABCD")).toBe(
      false
    );
  });

  it("applique le rate limiting par fenêtre glissante", () => {
    const key = `test-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(false);
  });

  it("normalise les numéros de téléphone malagasy", () => {
    expect(validateMalagasyPhone("+261 34 87 737 15")).toBe("0348773715");
    expect(validateMalagasyPhone("261325127880")).toBe("0325127880");
    expect(validateMalagasyPhone("034 12 300 01")).toBe("0341230001");
  });

  it("applique la matrice RBAC des rôles administrateurs", () => {
    expect(ROLE_PERMISSIONS_MAP.SUPER_ADMIN).toContain(PERMISSIONS.ADMINS_MANAGE);
    expect(ROLE_PERMISSIONS_MAP.ADMIN).not.toContain(PERMISSIONS.ADMINS_MANAGE);
    expect(ROLE_PERMISSIONS_MAP.GESTIONNAIRE).toContain(PERMISSIONS.STOCK_MANAGE);
    expect(ROLE_PERMISSIONS_MAP.GESTIONNAIRE).not.toContain(
      PERMISSIONS.ORDERS_UPDATE
    );
    expect(ROLE_PERMISSIONS_MAP.CUSTOMER).toHaveLength(0);
  });

  it("gère le mode fabrication à la commande vs stock fixe", () => {
    expect(
      getAvailableBookQuantity({ manageStock: false, stockQty: 0, reservedQty: 0 })
    ).toBe(99);
    expect(
      isBookInStock({ manageStock: false, stockQty: 0, reservedQty: 0 })
    ).toBe(true);
    expect(
      getAvailableBookQuantity({ manageStock: true, stockQty: 4, reservedQty: 2 })
    ).toBe(2);
    expect(
      isBookInStock({ manageStock: true, stockQty: 2, reservedQty: 2 })
    ).toBe(false);
    expect(isCompactDemoCover("/uploads/books/demo-koreen.webp", true)).toBe(true);
    expect(isCompactDemoCover("/uploads/books/p0001.webp", false)).toBe(false);
  });

  it("exige la cohérence de la double confirmation de mot de passe", () => {
    const badReg = registerSchema.safeParse({
      firstName: "Aina",
      lastName: "Rakoto",
      email: "aina@example.com",
      phone: "0341234567",
      password: "Password123!",
      confirmPassword: "DifferentPassword!",
    });
    expect(badReg.success).toBe(false);

    const goodReg = registerSchema.safeParse({
      firstName: "Aina",
      lastName: "Rakoto",
      email: "aina@example.com",
      phone: "0341234567",
      password: "Password123!",
      confirmPassword: "Password123!",
    });
    expect(goodReg.success).toBe(true);

    expect(
      passwordChangeSchema.safeParse({
        currentPassword: "OldPassword1!",
        newPassword: "NewPassword123!",
        confirmNewPassword: "MismatchPassword!",
      }).success
    ).toBe(false);

    expect(
      resetPasswordSchema.safeParse({
        token: "1234567890abcdef1234567890abcdef",
        password: "NewPassword123!",
        confirmPassword: "NewPassword123!",
      }).success
    ).toBe(true);
  });
});
