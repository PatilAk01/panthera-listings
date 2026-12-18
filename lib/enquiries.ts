import { prisma } from "./prisma";
import type { EnquiryInput } from "./validation";

export async function createEnquiry(input: EnquiryInput) {
  const property = await prisma.property.findUnique({ where: { id: input.propertyId }, select: { id: true } });
  if (!property) return null;
  return prisma.enquiry.create({ data: input });
}
