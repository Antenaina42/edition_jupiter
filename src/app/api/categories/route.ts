import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true, deletedAt: null },
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      include: {
        _count: {
          select: {
            books: {
              where: { status: "PUBLISHED", deletedAt: null },
            },
          },
        },
      },
    });

    return NextResponse.json({ categories });
  } catch (err) {
    console.error("[API categories GET]", err);
    return NextResponse.json(
      { error: "Erreur lors du chargement des collections." },
      { status: 500 }
    );
  }
}
