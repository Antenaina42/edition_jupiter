import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";

export async function GET(request: Request) {
  const { errorResponse } = await requireAdmin(PERMISSIONS.CUSTOMERS_READ);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";

  const users = await prisma.user.findMany({
    where: {
      deletedAt: null,
      role: { code: "CUSTOMER" },
      ...(q
        ? {
            OR: [
              { email: { contains: q } },
              { firstName: { contains: q } },
              { lastName: { contains: q } },
              { phone: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      createdAt: true,
      lastLoginAt: true,
      orders: {
        select: {
          id: true,
          orderNumber: true,
          totalMinor: true,
          orderStatus: true,
          paymentStatus: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  const customers = users.map((u) => ({
    ...u,
    ordersCount: u.orders.length,
    totalSpentMinor: u.orders
      .filter((o) => o.paymentStatus === "SUCCESS")
      .reduce((acc, o) => acc + o.totalMinor, 0),
  }));

  return NextResponse.json({ customers });
}
