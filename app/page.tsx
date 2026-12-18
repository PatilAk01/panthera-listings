import { Listings } from "@/components/Listings";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Homes for sale</h1>
      <Listings />
    </main>
  );
}
