import { PrismaClient, PropertyStatus } from "@prisma/client";

const prisma = new PrismaClient();

// All listings are made up. Prices are in rupees.
const properties = [
  { title: "Sunrise Heights 2BHK", city: "Pune", locality: "Baner", bhk: 2, price: 8_500_000, areaSqft: 980, status: PropertyStatus.READY },
  { title: "Green Valley Residency", city: "Pune", locality: "Hinjewadi", bhk: 3, price: 11_200_000, areaSqft: 1_350, status: PropertyStatus.UNDER_CONSTRUCTION },
  { title: "Riverside Studio Homes", city: "Pune", locality: "Kharadi", bhk: 1, price: 4_600_000, areaSqft: 560, status: PropertyStatus.READY },
  { title: "Skyline Towers", city: "Mumbai", locality: "Powai", bhk: 2, price: 19_500_000, areaSqft: 870, status: PropertyStatus.READY },
  { title: "Harbour View Apartments", city: "Mumbai", locality: "Chembur", bhk: 3, price: 27_800_000, areaSqft: 1_240, status: PropertyStatus.UNDER_CONSTRUCTION },
  { title: "Palm Grove 1BHK", city: "Mumbai", locality: "Thane West", bhk: 1, price: 7_900_000, areaSqft: 520, status: PropertyStatus.READY },
  { title: "Lakeshore Villas", city: "Bengaluru", locality: "Whitefield", bhk: 4, price: 32_000_000, areaSqft: 2_600, status: PropertyStatus.UNDER_CONSTRUCTION },
  { title: "Tech Park Residences", city: "Bengaluru", locality: "Electronic City", bhk: 2, price: 7_200_000, areaSqft: 1_050, status: PropertyStatus.READY },
  { title: "Orchid Enclave", city: "Bengaluru", locality: "HSR Layout", bhk: 3, price: 16_500_000, areaSqft: 1_600, status: PropertyStatus.READY },
  { title: "Heritage Court", city: "Hyderabad", locality: "Gachibowli", bhk: 3, price: 13_400_000, areaSqft: 1_720, status: PropertyStatus.UNDER_CONSTRUCTION },
  { title: "Pearl City Homes", city: "Hyderabad", locality: "Kondapur", bhk: 2, price: 8_900_000, areaSqft: 1_180, status: PropertyStatus.READY },
  { title: "Banyan Penthouse", city: "Hyderabad", locality: "Jubilee Hills", bhk: 5, price: 54_000_000, areaSqft: 4_200, status: PropertyStatus.READY },
];

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function main() {
  for (const p of properties) {
    const slug = slugify(`${p.title} ${p.locality}`);
    const description =
      `${p.bhk} BHK home in ${p.locality}, ${p.city}, with ${p.areaSqft} sq ft of carpet area. ` +
      (p.status === PropertyStatus.READY
        ? "Ready to move in."
        : "Under construction, possession expected within 24 months.");
    // upsert makes the seed safe to run more than once
    await prisma.property.upsert({
      where: { slug },
      update: { ...p, description },
      create: { ...p, slug, description },
    });
  }
  console.log(`Seeded ${properties.length} properties`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
