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
import {
  visitRwandaImages,
  visitRwandaGenericGallery,
} from "./visitRwandaImages.js";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// Match itineraries by a unique substring of their seed-data title so this
// stays robust if titles are tweaked in the dashboard.
const GALLERIES = [
  {
    titleContains: "Volcanoes",
    imageUrl: visitRwandaImages.gorillas.cover,
    imageUrls: visitRwandaImages.gorillas.gallery,
  },
  {
    titleContains: "Lake Kivu",
    imageUrl: visitRwandaImages.lakeKivu.cover,
    imageUrls: visitRwandaImages.lakeKivu.gallery,
  },
  {
    titleContains: "Kigali",
    imageUrl: visitRwandaImages.kigali.cover,
    imageUrls: visitRwandaImages.kigali.gallery,
  },
  {
    titleContains: "Coffee",
    imageUrl: visitRwandaImages.coffee.cover,
    imageUrls: visitRwandaImages.coffee.gallery,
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
  const generic = visitRwandaGenericGallery;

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
