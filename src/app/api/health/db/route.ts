import { NextResponse } from "next/server";
import { testMysqlConnection } from "@/lib/mysql";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await testMysqlConnection();
    const booksCount = await prisma.book.count({
      where: { status: "PUBLISHED", deletedAt: null },
    });

    return NextResponse.json({
      ok: true,
      mysql2: "connected",
      prisma: "connected",
      publishedBooks: booksCount,
    });
  } catch (err) {
    console.error("[API health/db] Database connection error:", err);
    return NextResponse.json(
      {
        ok: false,
        error: "Database connection failed. Check DATABASE_URL and MySQL access.",
      },
      { status: 500 }
    );
  }
}
