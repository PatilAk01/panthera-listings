import { EnquiryStatus } from "@prisma/client";
import { prisma } from "./prisma";
import type { EnquiryInput } from "./validation";

export async function createEnquiry(input: EnquiryInput) {
  const property = await prisma.property.findUnique({ where: { id: input.propertyId }, select: { id: true } });
  if (!property) return null;
  return prisma.enquiry.create({ data: input });
}

export function listEnquiries(status?: EnquiryStatus) {
  return prisma.enquiry.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: { property: { select: { title: true, slug: true } } },
  });
}

export async function markContacted(id: number) {
  const existing = await prisma.enquiry.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return null;
  return prisma.enquiry.update({
    where: { id },
    data: { status: EnquiryStatus.CONTACTED, contactedAt: new Date() },
  });
}
