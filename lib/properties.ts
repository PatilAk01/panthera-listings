import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import type { ListingQuery } from "./validation";

// The only place that knows how listing filters map to SQL.
// Used by the API route and by the server-rendered detail page.
export async function findProperties(q: ListingQuery) {
  const where: Prisma.PropertyWhereInput = {};
  if (q.city) where.city = q.city;
  if (q.bhk) where.bhk = q.bhk;
  if (q.minPrice !== undefined || q.maxPrice !== undefined) {
    where.price = { gte: q.minPrice, lte: q.maxPrice };
  }

  const orderBy: Prisma.PropertyOrderByWithRelationInput =
    q.sort === "price_desc" ? { price: "desc" } : q.sort === "price_asc" ? { price: "asc" } : { createdAt: "desc" };

  return prisma.property.findMany({ where, orderBy });
}

export function findPropertyBySlug(slug: string) {
  return prisma.property.findUnique({ where: { slug } });
}

export async function listCities() {
  const rows = await prisma.property.findMany({
    distinct: ["city"],
    select: { city: true },
    orderBy: { city: "asc" },
  });
  return rows.map((r) => r.city);
}
