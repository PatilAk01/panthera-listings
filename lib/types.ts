// Shapes the browser receives from the API (dates arrive as strings in JSON).
export type PropertyDTO = {
  id: number;
  slug: string;
  title: string;
  city: string;
  locality: string;
  bhk: number;
  price: number;
  areaSqft: number;
  status: "READY" | "UNDER_CONSTRUCTION";
  description: string;
};
