import crypto from "crypto";
import { cookies } from "next/headers";

const ORDER_ACCESS_COOKIE = "jupiter_order_access";

function getSecret(): string {
  return (
    process.env.JWT_SECRET?.trim() ||
    "dev-only-jupiter-fallback-secret-change-in-production-env-64chars"
  );
}

export function signOrderAccessToken(orderNumber: string): string {
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(orderNumber)
    .digest("hex");
  return `${orderNumber}.${sig}`;
}

export function verifyOrderAccessToken(
  token: string,
  expectedOrderNumber: string
): boolean {
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [orderNum, sig] = parts;
  if (orderNum !== expectedOrderNumber) return false;
  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(orderNum)
    .digest("hex");
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function appendOrderAccessCookie(
  existingCookiesHeader: string | null,
  orderNumber: string
): Promise<string> {
  const cookieStore = await cookies();
  const prev = cookieStore.get(ORDER_ACCESS_COOKIE)?.value || "";
  const list = prev
    .split("|")
    .filter(Boolean)
    .slice(-9);
  const newToken = signOrderAccessToken(orderNumber);
  if (!list.includes(newToken)) {
    list.push(newToken);
  }
  void existingCookiesHeader;
  return list.join("|");
}

export async function hasGuestOrderAccess(orderNumber: string): Promise<boolean> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(ORDER_ACCESS_COOKIE)?.value;
  if (!raw) return false;
  return raw
    .split("|")
    .filter(Boolean)
    .some((tok) => verifyOrderAccessToken(tok, orderNumber));
}

export { ORDER_ACCESS_COOKIE };
