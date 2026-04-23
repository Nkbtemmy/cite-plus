// One-off, non-destructive update: gives each existing itinerary a multi-image
// gallery so the new HeroGallery mosaic has enough photos to render its
// 1+4 layout with overflow badge. Safe to re-run.
//
// Usage:
//   docker exec -it citeplus-backend node prisma/updateItineraryImages.js
//   (or, locally) node prisma/updateItineraryImages.js

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// Match itineraries by a unique substring of their seed-data title so this
// stays robust if titles are tweaked in the dashboard.
const GALLERIES = [
  {
    titleContains: "Volcanoes",
    imageUrl:
      "https://www.visitrwanda.com/wp-content/uploads/fly-images/1544/Visit-Rwanda-Kwita-Izina-Baby-Gorilla-3-1920x1280.jpg?auto=compress&cs=tinysrgb&w=1200",
    imageUrls: [
      "https://www.visitrwanda.com/wp-content/uploads/fly-images/1544/Visit-Rwanda-Kwita-Izina-Baby-Gorilla-3-1920x1280.jpg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/2819559/pexels-photo-2819559.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1670732/pexels-photo-1670732.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/2876511/pexels-photo-2876511.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1271619/pexels-photo-1271619.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/2387873/pexels-photo-2387873.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1542493/pexels-photo-1542493.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/3551246/pexels-photo-3551246.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
  },
  {
    titleContains: "Lake Kivu",
    imageUrl:
      "https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=1200",
    imageUrls: [
      "https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1430676/pexels-photo-1430676.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1450360/pexels-photo-1450360.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/189349/pexels-photo-189349.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1295138/pexels-photo-1295138.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1004665/pexels-photo-1004665.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1450082/pexels-photo-1450082.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
  },
  {
    titleContains: "Kigali",
    imageUrl:
      "https://images.pexels.com/photos/1105766/pexels-photo-1105766.jpeg?auto=compress&cs=tinysrgb&w=1200",
    imageUrls: [
      "https://images.pexels.com/photos/1105766/pexels-photo-1105766.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/2387873/pexels-photo-2387873.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/2407071/pexels-photo-2407071.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1709003/pexels-photo-1709003.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/2675268/pexels-photo-2675268.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1797161/pexels-photo-1797161.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/2696064/pexels-photo-2696064.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/2386144/pexels-photo-2386144.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
  },
  {
    titleContains: "Coffee",
    imageUrl:
      "https://images.pexels.com/photos/1695777/pexels-photo-1695777.jpeg?auto=compress&cs=tinysrgb&w=1200",
    imageUrls: [
      "https://images.pexels.com/photos/1695777/pexels-photo-1695777.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/4226880/pexels-photo-4226880.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/2074122/pexels-photo-2074122.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1695052/pexels-photo-1695052.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/4187609/pexels-photo-4187609.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1813466/pexels-photo-1813466.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/4109743/pexels-photo-4109743.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
  },
];

async function main() {
  console.log("🖼  Updating itinerary galleries (non-destructive)…\n");

  let updated = 0;
  let missed  = 0;

  for (const g of GALLERIES) {
    const matches = await prisma.itinerary.findMany({
      where: { title: { contains: g.titleContains, mode: "insensitive" } },
      select: { id: true, title: true },
    });

    if (matches.length === 0) {
      console.log(`  ⚠  No itinerary matches "${g.titleContains}" — skipped.`);
      missed += 1;
      continue;
    }

    for (const it of matches) {
      await prisma.itinerary.update({
        where: { id: it.id },
        data: { imageUrl: g.imageUrl, imageUrls: g.imageUrls },
      });
      console.log(`  ✓ ${it.title} — ${g.imageUrls.length} photos`);
      updated += 1;
    }
  }

  // Bonus: any itinerary that still has 0 or 1 images gets a generic Rwanda
  // travel set so the gallery never feels empty in the new UI.
  const generic = [
    "https://www.visitrwanda.com/wp-content/uploads/fly-images/1544/Visit-Rwanda-Kwita-Izina-Baby-Gorilla-3-1920x1280.jpg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/2387873/pexels-photo-2387873.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/1695777/pexels-photo-1695777.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/1430676/pexels-photo-1430676.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/2407071/pexels-photo-2407071.jpeg?auto=compress&cs=tinysrgb&w=1200",
  ];

  const sparse = await prisma.itinerary.findMany({
    select: { id: true, title: true, imageUrls: true },
  });
  for (const it of sparse) {
    if (!it.imageUrls || it.imageUrls.length < 2) {
      await prisma.itinerary.update({
        where: { id: it.id },
        data: { imageUrl: generic[0], imageUrls: generic },
      });
      console.log(`  ✓ ${it.title} — backfilled generic gallery`);
      updated += 1;
    }
  }

  console.log(`\nDone. ${updated} itinerary update(s), ${missed} unmatched bucket(s).`);
}

main()
  .then(() => prisma.$disconnect().then(() => pool.end()))
  .catch(async (e) => {
    console.error("Update failed:", e);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });
