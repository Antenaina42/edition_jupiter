import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";

function getPeriodRange(period: string, startStr?: string | null, endStr?: string | null) {
  const now = new Date();
  let start = new Date(now.getFullYear(), now.getMonth(), 1);
  let end = now;

  if (period === "today") {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  } else if (period === "week") {
    const day = now.getDay() === 0 ? 7 : now.getDay();
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (day - 1), 0, 0, 0);
  } else if (period === "year") {
    start = new Date(now.getFullYear(), 0, 1);
  } else if (period === "custom" && startStr && endStr) {
    const s = new Date(startStr);
    const e = new Date(endStr);
    if (!Number.isNaN(s.getTime()) && !Number.isNaN(e.getTime())) {
      start = s;
      e.setHours(23, 59, 59, 999);
      end = e;
    }
  }

  return { start, end };
}

export async function GET(request: Request) {
  const { errorResponse } = await requireAdmin(PERMISSIONS.DASHBOARD_VIEW);
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get("period") || "month";
    const startStr = searchParams.get("start");
    const endStr = searchParams.get("end");
    const { start, end } = getPeriodRange(period, startStr, endStr);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const monthStart = new Date(todayStart.getFullYear(), todayStart.getMonth(), 1);

    const paidStatuses = ["PAYMENT_CONFIRMED", "PREPARING", "SHIPPED", "DELIVERED"] as const;

    const [
      periodOrders,
      todaySalesAgg,
      monthSalesAgg,
      totalRevenueAgg,
      pendingCount,
      paidCount,
      shippedCount,
      totalBooks,
      outOfStockBooks,
      lowStockBooks,
      newCustomersCount,
      topBooks,
      demoUnpricedCount,
    ] = await Promise.all([
      prisma.order.findMany({
        where: { createdAt: { gte: start, lte: end } },
        select: {
          id: true,
          totalMinor: true,
          orderStatus: true,
          paymentStatus: true,
          paymentMethod: true,
          createdAt: true,
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.order.aggregate({
        where: {
          createdAt: { gte: todayStart },
          paymentStatus: "SUCCESS",
        },
        _sum: { totalMinor: true },
        _count: true,
      }),
      prisma.order.aggregate({
        where: {
          createdAt: { gte: monthStart },
          paymentStatus: "SUCCESS",
        },
        _sum: { totalMinor: true },
        _count: true,
      }),
      prisma.order.aggregate({
        where: { paymentStatus: "SUCCESS" },
        _sum: { totalMinor: true },
      }),
      prisma.order.count({ where: { orderStatus: "PENDING_PAYMENT" } }),
      prisma.order.count({ where: { orderStatus: { in: [...paidStatuses] } } }),
      prisma.order.count({ where: { orderStatus: "SHIPPED" } }),
      prisma.book.count({ where: { deletedAt: null } }),
      prisma.book.count({ where: { deletedAt: null, manageStock: true, stockQty: { lte: 0 } } }),
      prisma.book.findMany({
        where: { deletedAt: null, manageStock: true, stockQty: { lte: 5 } },
        take: 8,
        orderBy: { stockQty: "asc" },
        select: { id: true, title: true, stockQty: true, reservedQty: true, lowStockThreshold: true },
      }),
      prisma.user.count({
        where: {
          deletedAt: null,
          role: { code: "CUSTOMER" },
          createdAt: { gte: start, lte: end },
        },
      }),
      prisma.book.findMany({
        where: { deletedAt: null },
        orderBy: { salesCount: "desc" },
        take: 6,
        select: {
          id: true,
          title: true,
          salesCount: true,
          priceMinor: true,
          coverImageUrl: true,
        },
      }),
      prisma.book.count({
        where: { deletedAt: null, isDemo: true, priceMinor: null },
      }),
    ]);

    // Build daily series & payment method breakdown
    const seriesMap = new Map<string, { date: string; revenue: number; orders: number }>();
    const paymentBreakdownMap = new Map<string, { method: string; count: number; amount: number }>();

    let periodRevenue = 0;
    for (const o of periodOrders) {
      const dateKey = o.createdAt.toISOString().slice(0, 10);
      const entry = seriesMap.get(dateKey) ?? { date: dateKey, revenue: 0, orders: 0 };
      entry.orders += 1;
      if (o.paymentStatus === "SUCCESS") {
        entry.revenue += o.totalMinor;
        periodRevenue += o.totalMinor;
      }
      seriesMap.set(dateKey, entry);

      const pm = paymentBreakdownMap.get(o.paymentMethod) ?? {
        method: o.paymentMethod,
        count: 0,
        amount: 0,
      };
      pm.count += 1;
      if (o.paymentStatus === "SUCCESS") {
        pm.amount += o.totalMinor;
      }
      paymentBreakdownMap.set(o.paymentMethod, pm);
    }

    return NextResponse.json({
      kpis: {
        totalRevenue: totalRevenueAgg._sum.totalMinor ?? 0,
        periodRevenue,
        todaySales: todaySalesAgg._sum.totalMinor ?? 0,
        monthSales: monthSalesAgg._sum.totalMinor ?? 0,
        totalOrdersInPeriod: periodOrders.length,
        pendingOrders: pendingCount,
        paidOrders: paidCount,
        shippedOrders: shippedCount,
        totalBooks,
        outOfStockBooks,
        newCustomers: newCustomersCount,
        demoUnpricedCount,
      },
      charts: {
        series: Array.from(seriesMap.values()),
        topBooks,
        paymentBreakdown: Array.from(paymentBreakdownMap.values()),
      },
      alerts: {
        lowStockBooks,
      },
    });
  } catch (err) {
    console.error("[API admin dashboard]", err);
    return NextResponse.json(
      { error: "Erreur lors du chargement des statistiques." },
      { status: 500 }
    );
  }
}
