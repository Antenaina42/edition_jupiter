import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const zones = await prisma.deliveryZone.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { feeMinor: "asc" }],
    });
    return NextResponse.json({ zones });
  } catch (err) {
    console.error("[API delivery-zones GET]", err);
    return NextResponse.json(
      { error: "Erreur lors du chargement des modes de livraison." },
      { status: 500 }
    );
  }
}
