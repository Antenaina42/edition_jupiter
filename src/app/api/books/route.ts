import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { releaseExpiredReservations } from "@/lib/orders";
import { getAvailableBookQuantity } from "@/lib/constants";

export async function GET(request: Request) {
  try {
    await releaseExpiredReservations();

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const catalogType = searchParams.get("catalogType")?.trim() || "";
    const availability = searchParams.get("availability")?.trim() || "all";
    const sort = searchParams.get("sort")?.trim() || "newest";
    const featured = searchParams.get("featured");
    const minPriceParam = searchParams.get("minPrice");
    const maxPriceParam = searchParams.get("maxPrice");
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(48, Math.max(1, Number(searchParams.get("limit") || 12)));

    const where: Prisma.BookWhereInput = {
      status: "PUBLISHED",
      deletedAt: null,
    };

    const andFilters: Prisma.BookWhereInput[] = [];

    if (q) {
      andFilters.push({
        OR: [
          { title: { contains: q } },
          { isbn: { contains: q } },
          { author: { name: { contains: q } } },
        ],
      });
    }

    if (category && category !== "all") {
      where.category = { slug: category, deletedAt: null };
    }

    if (
      catalogType === "JUPITER_EDITION" ||
      catalogType === "LIBRARY_SELECTION"
    ) {
      where.catalogType = catalogType;
    }

    if (featured === "true") {
      where.isFeatured = true;
    }

    if (availability === "in_stock") {
      andFilters.push({
        OR: [{ manageStock: false }, { stockQty: { gt: 0 } }],
      });
    } else if (availability === "out_of_stock") {
      where.manageStock = true;
      where.stockQty = { lte: 0 };
    }

    if (andFilters.length > 0) {
      where.AND = andFilters;
    }

    const minPrice = minPriceParam ? Number(minPriceParam) : null;
    const maxPrice = maxPriceParam ? Number(maxPriceParam) : null;
    if (
      (minPrice !== null && Number.isFinite(minPrice)) ||
      (maxPrice !== null && Number.isFinite(maxPrice))
    ) {
      where.priceMinor = {};
      if (minPrice !== null && Number.isFinite(minPrice)) {
        where.priceMinor.gte = minPrice;
      }
      if (maxPrice !== null && Number.isFinite(maxPrice)) {
        where.priceMinor.lte = maxPrice;
      }
    }

    let orderBy: Prisma.BookOrderByWithRelationInput[] = [{ createdAt: "desc" }];
    if (sort === "price_asc") {
      orderBy = [{ priceMinor: "asc" }, { createdAt: "desc" }];
    } else if (sort === "price_desc") {
      orderBy = [{ priceMinor: "desc" }, { createdAt: "desc" }];
    } else if (sort === "popular") {
      orderBy = [{ salesCount: "desc" }, { createdAt: "desc" }];
    }

    const [total, books] = await Promise.all([
      prisma.book.count({ where }),
      prisma.book.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          author: { select: { id: true, name: true, slug: true } },
          category: { select: { id: true, name: true, slug: true } },
        },
      }),
    ]);

    const items = books.map((b) => ({
      ...b,
      availableQty: getAvailableBookQuantity(b),
    }));

    return NextResponse.json({
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    console.error("[API books GET]", err);
    return NextResponse.json(
      { error: "Erreur lors du chargement du catalogue." },
      { status: 500 }
    );
  }
}
