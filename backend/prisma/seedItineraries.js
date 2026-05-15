// Non-destructive demo seeder.
// 1. Upserts the canonical demo accounts (admin, two planners, two travelers)
//    so you can always log in with documented credentials. Existing real
//    signups are preserved — only the demo emails listed below are touched,
//    and only their password hash + profile are reset to the seed values.
// 2. Inserts the 3 default published itineraries (Gorillas, Lake Kivu, Kigali)
//    if none exist yet. Skips if any are already in the DB.
//
// Usage:
//   docker exec -it citeplus-backend node prisma/seedItineraries.js
//   (or, locally) node prisma/seedItineraries.js

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import bcrypt from "bcryptjs";
import { visitRwandaImages } from "./visitRwandaImages.js";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// Demo accounts. Passwords are intentionally well-known so the team can log
// in; rotate these before any production deploy.
const DEMO_USERS = [
  {
    email: "admin@citeplus.com",
    password: "Admin@123456",
    firstName: "Admin",
    lastName: "User",
    role: "ADMIN",
    phone: "+250788123456",
    bio: "Platform administrator for CitePlus Rwanda",
  },
  {
    email: "johndoe@citeplus.rw",
    password: "Planner@123456",
    firstName: "John",
    lastName: "Doe",
    role: "PLANNER",
    phone: "+250701234567",
    bio: "Expert tour planner specializing in gorilla treks and cultural experiences",
  },
  {
    email: "jane.smith@citeplus.rw",
    password: "Planner@123456",
    firstName: "Jane",
    lastName: "Smith",
    role: "PLANNER",
    phone: "+250702345678",
    bio: "Lake Kivu and cultural immersion specialist",
  },
  {
    email: "robert.wilson@example.com",
    password: "User@123456",
    firstName: "Robert",
    lastName: "Wilson",
    role: "USER",
    phone: "+250703456789",
    bio: "Adventure enthusiast from USA",
  },
  {
    email: "maria.garcia@example.com",
    password: "User@123456",
    firstName: "Maria",
    lastName: "Garcia",
    role: "USER",
    phone: "+250704567890",
    bio: "Wildlife photography lover from Spain",
  },
];

const ITINERARIES = [
  {
    title: "Volcanoes & Mountain Gorillas: 5-Day Immersion",
    description:
      "Experience the majesty of Rwanda's Volcanoes National Park on this unforgettable 5-day journey. Trek through mist-covered mountains to encounter endangered mountain gorillas in their natural habitat. Visit local communities, hike volcanic peaks, and explore the stunning crater lakes. This is the ultimate wildlife adventure that will forever change your perspective on conservation and nature.",
    shortDescription:
      "Trek mountain gorillas and hike volcanic peaks in Volcanoes National Park",
    location: "Musanze, Volcanoes National Park",
    latitude: -1.4971,
    longitude: 29.5916,
    duration: 5,
    startDate: new Date("2026-06-15"),
    endDate: new Date("2026-06-20"),
    maxParticipants: 8,
    price: "2500",
    currency: "USD",
    difficulty: "HARD",
    season: "Year-round (best: Jan-Feb, Jun-Sep)",
    accessibility: "Moderate fitness level required",
    highlights: [
      "Mountain gorilla trekking",
      "Hike Mount Karisimbi (4507m)",
      "Visit Dian Fossey Research Center",
      "Explore crater lakes",
      "Cultural village visits",
    ],
    activities: ["Hiking", "Wildlife Viewing", "Cultural Tourism", "Photography"],
    inclusions: [
      "Professional guide",
      "Gorilla permit",
      "All meals",
      "Lodge accommodation",
      "Park entrance fees",
      "Transportation",
    ],
    exclusions: ["International flights", "Travel insurance", "Personal expenses", "Tips"],
    requirements: [
      "Valid passport",
      "Yellow fever vaccination",
      "Good physical fitness",
      "Hiking boots required",
    ],
    thingsToBring: [
      "Hiking boots",
      "Rain jacket",
      "Thermal layers",
      "Binoculars",
      "Camera",
      "Sun protection",
    ],
    mealsIncluded: ["Breakfast", "Lunch", "Dinner"],
    transportationMode: ["Private Vehicle", "Hiking"],
    dailyItinerary:
      "Day 1: Arrive Kigali, transfer to Musanze. Day 2: Gorilla trekking permit briefing and introductory hike. Day 3: Full-day gorilla trek. Day 4: Mount Karisimbi hike and crater lakes exploration. Day 5: Visit Dian Fossey Research Center and depart.",
    images: visitRwandaImages.gorillas,
    rating: 4.8,
    reviewCount: 12,
    viewCount: 450,
    bookingCount: 18,
  },
  {
    title: "Lake Kivu Lakeside Escape: 3-Day Beach Retreat",
    description:
      "Unwind on the pristine shores of Lake Kivu, one of Africa's most beautiful lakes. This 3-day escape combines relaxation with adventure: kayak across crystal-clear waters, visit island communities, enjoy sunset boat tours, and explore the vibrant local fish markets. Perfect for travelers seeking beach relaxation without leaving Rwanda's cultural heartland.",
    shortDescription: "Relax, kayak, and explore charming beach towns on Lake Kivu",
    location: "Karongi (Kibuye), Lake Kivu",
    latitude: -2.0611,
    longitude: 29.2567,
    duration: 3,
    startDate: new Date("2026-07-01"),
    endDate: new Date("2026-07-04"),
    maxParticipants: 12,
    price: "600",
    currency: "USD",
    difficulty: "EASY",
    season: "Year-round (best: Jun-Sep, Dec-Feb)",
    accessibility: "Wheelchair accessible accommodations available",
    highlights: [
      "Beach relaxation",
      "Sunset boat cruise",
      "Island hopping",
      "Kayaking adventure",
      "Fish market visit",
    ],
    activities: ["Water Sports", "Beach", "Cultural Tourism", "Food Tour"],
    inclusions: ["Beach accommodation", "All meals", "Boat tours", "Kayak equipment", "Local guide"],
    exclusions: ["Travel insurance", "Personal expenses"],
    requirements: ["Basic swimming ability", "Valid passport"],
    thingsToBring: ["Swimsuit", "Sunscreen", "Beach towel", "Casual clothes", "Sandals"],
    mealsIncluded: ["Breakfast", "Lunch", "Dinner"],
    transportationMode: ["Boat", "Walking"],
    dailyItinerary:
      "Day 1: Arrive Kibuye, settle in beachfront hotel, evening sunset cruise. Day 2: Morning kayaking, island visit, fish market tour, afternoon beach time. Day 3: Beach relaxation, sunset viewing, local restaurant dinner.",
    images: visitRwandaImages.lakeKivu,
    rating: 4.6,
    reviewCount: 8,
    viewCount: 320,
    bookingCount: 24,
  },
  {
    title: "Kigali Cultural & Historical Tour: 2-Day Discovery",
    description:
      "Explore Rwanda's vibrant capital city with a 2-day comprehensive tour covering historical sites, museums, and local culture. Visit the Genocide Memorial, meet local artisans, explore the bustling central market, and enjoy authentic Rwandan cuisine at traditional restaurants. A meaningful journey to understand Rwanda's past and present.",
    shortDescription: "Discover Kigali's museums, markets, and rich cultural heritage",
    location: "Kigali, Rwanda",
    latitude: -1.9536,
    longitude: 29.8739,
    duration: 2,
    startDate: new Date("2026-05-25"),
    endDate: new Date("2026-05-27"),
    maxParticipants: 20,
    price: "250",
    currency: "USD",
    difficulty: "EASY",
    season: "Year-round",
    accessibility: "Fully wheelchair accessible",
    highlights: [
      "Genocide Memorial visit",
      "Kigali Museum",
      "Traditional craft market",
      "Local restaurant experiences",
      "City skyline views",
    ],
    activities: ["Museum Tours", "Shopping", "Food Tour", "Cultural Activities"],
    inclusions: ["Hotel accommodation", "Guided tours", "All meals", "Museum entry fees", "Local transport"],
    exclusions: ["Optional activities", "Souvenirs"],
    requirements: ["Valid passport"],
    thingsToBring: ["Comfortable shoes", "Camera", "Light clothing", "Respectful attire for memorials"],
    mealsIncluded: ["Breakfast", "Lunch", "Dinner"],
    transportationMode: ["Bus", "Walking"],
    dailyItinerary:
      "Day 1: Genocide Memorial, Kigali Museum, craft market, traditional dinner. Day 2: Contemporary art galleries, local market, city tour, farewell dinner.",
    images: visitRwandaImages.kigali,
    rating: 4.7,
    reviewCount: 15,
    viewCount: 280,
    bookingCount: 32,
  },
];

async function upsertDemoUsers() {
  console.log("👤 Upserting demo accounts (password reset to seed values)…");
  const byRole = { ADMIN: [], PLANNER: [], USER: [] };

  for (const u of DEMO_USERS) {
    const passwordHash = await bcrypt.hash(u.password, 10);
    const saved = await prisma.user.upsert({
      where: { email: u.email },
      create: {
        email: u.email,
        password: passwordHash,
        firstName: u.firstName,
        lastName: u.lastName,
        role: u.role,
        isVerified: true,
        phone: u.phone,
        bio: u.bio,
      },
      update: {
        password: passwordHash,
        firstName: u.firstName,
        lastName: u.lastName,
        role: u.role,
        isVerified: true,
        phone: u.phone,
        bio: u.bio,
      },
    });
    byRole[saved.role].push({ email: saved.email, password: u.password });
    console.log(`  ✓ ${saved.role.padEnd(7)} ${saved.email}`);
  }
  return byRole;
}

async function ensureItineraries(plannerId) {
  const existingCount = await prisma.itinerary.count();
  if (existingCount > 0) {
    console.log(`\n🗺  ${existingCount} itineraries already exist — skipping itinerary insert.`);
    return 0;
  }

  console.log("\n🗺  Inserting default itineraries…");
  for (const it of ITINERARIES) {
    const { images, ...rest } = it;
    const created = await prisma.itinerary.create({
      data: {
        ...rest,
        status: "PUBLISHED",
        publishedAt: new Date(),
        plannerId,
        imageUrl: images.cover,
        imageUrls: images.gallery,
      },
    });
    console.log(`  ✓ ${created.title}`);
  }
  return ITINERARIES.length;
}

async function main() {
  console.log("🌱 Non-destructive demo seed starting…\n");

  const byRole = await upsertDemoUsers();
  const planner = await prisma.user.findUnique({
    where: { email: DEMO_USERS.find((u) => u.role === "PLANNER").email },
  });
  const inserted = await ensureItineraries(planner.id);

  console.log("\n══════════ Login credentials ══════════");
  for (const role of ["ADMIN", "PLANNER", "USER"]) {
    for (const { email, password } of byRole[role]) {
      console.log(`  ${role.padEnd(7)}  ${email.padEnd(32)}  ${password}`);
    }
  }
  console.log("═══════════════════════════════════════");
  console.log(`\n✨ Done. ${inserted} new itineraries inserted, ${DEMO_USERS.length} demo accounts ready.`);
}

main()
  .then(() => prisma.$disconnect().then(() => pool.end()))
  .catch(async (e) => {
    console.error("❌ Seed failed:", e);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });
