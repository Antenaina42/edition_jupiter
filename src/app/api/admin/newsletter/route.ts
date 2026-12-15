import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";

export async function GET() {
  const { errorResponse } = await requireAdmin(PERMISSIONS.CONTENT_MANAGE);
  if (errorResponse) return errorResponse;

  const subscribers = await prisma.newsletterSubscriber.findMany({
    orderBy: { subscribedAt: "desc" },
  });
  return NextResponse.json({ subscribers });
}
