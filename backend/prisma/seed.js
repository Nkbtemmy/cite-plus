import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import bcrypt from "bcryptjs";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌍 Starting CitePlus Rwanda seed data...");

  // Clear existing data (order matters — respect foreign key constraints)
  await prisma.booking.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.itinerary.deleteMany({});
  await prisma.plannerApplication.deleteMany({});
  await prisma.refreshToken.deleteMany({});
  await prisma.user.deleteMany({});

  // ============ CREATE USERS ============
  console.log("👤 Creating users...");

  const adminPassword = await bcrypt.hash("Admin@123456", 10);
  const plannerPassword = await bcrypt.hash("Planner@123456", 10);
  const userPassword = await bcrypt.hash("User@123456", 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@imagerwanda.com",
      password: adminPassword,
      firstName: "Admin",
      lastName: "User",
      role: "ADMIN",
      isVerified: true,
      phone: "+250788123456",
      bio: "Platform administrator for CitePlus Rwanda",
    },
  });

  const planner1 = await prisma.user.create({
    data: {
      email: "johndoe@citeplus.rw",
      password: plannerPassword,
      firstName: "John",
      lastName: "Doe",
      role: "PLANNER",
      isVerified: true,
      phone: "+250701234567",
      bio: "Expert tour planner specializing in gorilla treks and cultural experiences",
    },
  });

  const planner2 = await prisma.user.create({
    data: {
      email: "jane.smith@citeplus.rw",
      password: plannerPassword,
      firstName: "Jane",
      lastName: "Smith",
      role: "PLANNER",
      isVerified: true,
      phone: "+250702345678",
      bio: "Lake Kivu and cultural immersion specialist",
    },
  });

  const user1 = await prisma.user.create({
    data: {
      email: "robert.wilson@example.com",
      password: userPassword,
      firstName: "Robert",
      lastName: "Wilson",
      role: "USER",
      isVerified: true,
      phone: "+250703456789",
      bio: "Adventure enthusiast from USA",
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: "maria.garcia@example.com",
      password: userPassword,
      firstName: "Maria",
      lastName: "Garcia",
      role: "USER",
      isVerified: true,
      phone: "+250704567890",
      bio: "Wildlife photography lover from Spain",
    },
  });

  // ============ CREATE ITINERARIES ============
  console.log("🗺️  Creating Rwanda tourism itineraries...");

  // Itinerary 1: Volcanoes & Gorillas
  const itinerary1 = await prisma.itinerary.create({
    data: {
      title: "Volcanoes & Mountain Gorillas: 5-Day Immersion",
      description:
        "Experience the majesty of Rwanda's Volcanoes National Park on this unforgettable 5-day journey. Trek through mist-covered mountains to encounter endangered mountain gorillas in their natural habitat. Visit local communities, hike volcanic peaks, and explore the stunning crater lakes. This is the ultimate wildlife adventure that will forever change your perspective on conservation and nature.",
      shortDescription:
        "Trek mountain gorillas and hike volcanic peaks in Volcanoes National Park",
      location: "Musanze, Volcanoes National Park",
      latitude: -1.4971,
      longitude: 29.5916,
      duration: 5,
      startDate: new Date("2026-05-15"),
      endDate: new Date("2026-05-20"),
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
        "Stunning sunrise views",
      ],
      activities: [
        "Hiking",
        "Wildlife Viewing",
        "Cultural Tourism",
        "Photography",
      ],
      inclusions: [
        "Professional guide",
        "Gorilla permit",
        "All meals (breakfast, lunch, dinner)",
        "Accommodation in comfortable lodges",
        "Park entrance fees",
        "Transportation",
      ],
      exclusions: [
        "International flights",
        "Travel insurance",
        "Personal expenses",
        "Tips",
      ],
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
        "Medications",
      ],
      mealsIncluded: ["Breakfast", "Lunch", "Dinner"],
      transportationMode: [
        "Private Vehicle",
        "Hiking",
      ],
      dailyItinerary:
        "Day 1: Arrive Kigali, transfer to Musanze. Day 2: Gorilla trekking permit briefing and introductory hike. Day 3: Full-day gorilla trek. Day 4: Mount Karisimbi hike and crater lakes exploration. Day 5: Visit Dian Fossey Research Center and depart.",
      status: "PUBLISHED",
      publishedAt: new Date(),
      plannerId: planner1.id,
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
      rating: 4.8,
      reviewCount: 12,
      viewCount: 450,
      bookingCount: 18,
    },
  });

  // Itinerary 2: Lake Kivu Escape
  const itinerary2 = await prisma.itinerary.create({
    data: {
      title: "Lake Kivu Lakeside Escape: 3-Day Beach Retreat",
      description:
        "Unwind on the pristine shores of Lake Kivu, one of Africa's most beautiful lakes. This 3-day escape combines relaxation with adventure: kayak across crystal-clear waters, visit island communities, enjoy sunset boat tours, and explore the vibrant local fish markets. Perfect for travelers seeking beach relaxation without leaving Rwanda's cultural heartland.",
      shortDescription:
        "Relax, kayak, and explore charming beach towns on Lake Kivu",
      location: "Karongi (Kibuye), Lake Kivu",
      latitude: -2.0611,
      longitude: 29.2567,
      duration: 3,
      startDate: new Date("2026-06-01"),
      endDate: new Date("2026-06-04"),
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
        "Local cuisine tasting",
      ],
      activities: ["Water Sports", "Beach", "Cultural Tourism", "Food Tour"],
      inclusions: [
        "Beach accommodation",
        "All meals",
        "Boat tours",
        "Kayak equipment",
        "Local guide",
      ],
      exclusions: ["Travel insurance", "Personal expenses"],
      requirements: [
        "Basic swimming ability",
        "Valid passport",
      ],
      thingsToBring: [
        "Swimsuit",
        "Sunscreen",
        "Beach towel",
        "Casual clothes",
        "Sandals",
      ],
      mealsIncluded: ["Breakfast", "Lunch", "Dinner"],
      transportationMode: ["Boat", "Walking"],
      dailyItinerary:
        "Day 1: Arrive Kibuye, settle in beachfront hotel, evening sunset cruise. Day 2: Morning kayaking, island visit, fish market tour, afternoon beach time. Day 3: Beach relaxation, sunset viewing, local restaurant dinner.",
      status: "PUBLISHED",
      publishedAt: new Date(),
      plannerId: planner2.id,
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
      rating: 4.6,
      reviewCount: 8,
      viewCount: 320,
      bookingCount: 24,
    },
  });

  // Itinerary 3: Kigali City Tour
  const itinerary3 = await prisma.itinerary.create({
    data: {
      title: "Kigali Cultural & Historical Tour: 2-Day Discovery",
      description:
        "Explore Rwanda's vibrant capital city with a 2-day comprehensive tour covering historical sites, museums, and local culture. Visit the Genocide Memorial, meet local artisans, explore the bustling central market, and enjoy authentic Rwandan cuisine at traditional restaurants. A meaningful journey to understand Rwanda's past and present.",
      shortDescription:
        "Discover Kigali's museums, markets, and rich cultural heritage",
      location: "Kigali, Rwanda",
      latitude: -1.9536,
      longitude: 29.8739,
      duration: 2,
      startDate: new Date("2026-04-10"),
      endDate: new Date("2026-04-12"),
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
        "Contemporary art galleries",
      ],
      activities: [
        "Museum Tours",
        "Shopping",
        "Food Tour",
        "Cultural Activities",
      ],
      inclusions: [
        "Hotel accommodation",
        "Guided tours",
        "All meals",
        "Museum entry fees",
        "Local transport",
      ],
      exclusions: ["Optional activities", "Souvenirs"],
      requirements: ["Valid passport"],
      thingsToBring: [
        "Comfortable shoes",
        "Camera",
        "Light clothing",
        "Respectful attire for memorials",
      ],
      mealsIncluded: ["Breakfast", "Lunch", "Dinner"],
      transportationMode: ["Bus", "Walking"],
      dailyItinerary:
        "Day 1: Genocide Memorial, Kigali Museum, craft market, traditional dinner. Day 2: Contemporary art galleries, local market, city tour, farewell dinner.",
      status: "PUBLISHED",
      publishedAt: new Date(),
      plannerId: planner1.id,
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
      rating: 4.7,
      reviewCount: 15,
      viewCount: 280,
      bookingCount: 32,
    },
  });

  // Itinerary 4: Coffee & Countryside
  const itinerary4 = await prisma.itinerary.create({
    data: {
      title: "Coffee & Countryside: 3-Day Rural Immersion",
      description:
        "Experience authentic rural Rwanda on a 3-day journey through coffee plantations and countryside villages. Learn about Rwanda's world-renowned coffee production, participate in harvesting and processing, cook traditional meals with local families, and sleep in village homestays. A transformative experience supporting local communities while enjoying genuine hospitality.",
      shortDescription:
        "Tour coffee plantations and experience village life in rural Rwanda",
      location: "Musanze Region, Northern Rwanda",
      latitude: -1.3667,
      longitude: 29.6333,
      duration: 3,
      startDate: new Date("2026-07-05"),
      endDate: new Date("2026-07-08"),
      maxParticipants: 10,
      price: "450",
      currency: "USD",
      difficulty: "MODERATE",
      season: "Best: Jun-Jul, Nov-Dec (harvest seasons)",
      accessibility: "Moderate fitness level required",
      highlights: [
        "Coffee plantation tour",
        "Harvesting experience",
        "Traditional cooking class",
        "Village homestay",
        "Local craft workshops",
        "Scenic countryside walks",
      ],
      activities: [
        "Agritourism",
        "Cultural Immersion",
        "Cooking Class",
        "Craft Activities",
      ],
      inclusions: [
        "Homestay accommodation",
        "All meals cooked traditionally",
        "Coffee plantation guide",
        "Cooking class materials",
        "Local transport",
      ],
      exclusions: [
        "Coffee purchases",
        "Travel insurance",
      ],
      requirements: [
        "Valid passport",
        "Basic fitness",
        "Open mind and respectful attitude",
      ],
      thingsToBring: [
        "Work gloves",
        "Comfortable walking shoes",
        "Rain jacket",
        "Casual clothes",
        "Medications",
      ],
      mealsIncluded: ["Breakfast", "Lunch", "Dinner"],
      transportationMode: [
        "Vehicle",
        "Walking",
      ],
      dailyItinerary:
        "Day 1: Coffee plantation tour, harvesting experience, family introduction. Day 2: Traditional cooking class, village exploration, local craft workshops. Day 3: Sunrise walk, market visit, departure.",
      status: "PUBLISHED",
      publishedAt: new Date(),
      plannerId: planner2.id,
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
      rating: 4.9,
      reviewCount: 10,
      viewCount: 210,
      bookingCount: 14,
    },
  });

  console.log("✅ Itineraries created successfully!");

  // ============ CREATE BOOKINGS ============
  console.log("📅 Creating sample bookings...");

  await prisma.booking.create({
    data: {
      userId: user1.id,
      itineraryId: itinerary1.id,
      numberOfParticipants: 2,
      totalPrice: "5000",
      status: "CONFIRMED",
      confirmedAt: new Date(),
      specialRequests: "Vegetarian meals preferred",
    },
  });

  await prisma.booking.create({
    data: {
      userId: user2.id,
      itineraryId: itinerary2.id,
      numberOfParticipants: 1,
      totalPrice: "600",
      status: "CONFIRMED",
      confirmedAt: new Date(),
      specialRequests: "Photography-friendly timing preferred",
    },
  });

  // ============ CREATE REVIEWS ============
  console.log("⭐ Creating sample reviews...");

  await prisma.review.create({
    data: {
      userId: user1.id,
      itineraryId: itinerary1.id,
      rating: 5,
      title: "Incredible gorilla experience!",
      comment:
        "The gorilla trek was the highlight of my life. John's expertise and care made everything seamless. Highly recommended!",
      helpfulCount: 23,
    },
  });

  await prisma.review.create({
    data: {
      userId: user2.id,
      itineraryId: itinerary2.id,
      rating: 4,
      title: "Beautiful lake, great value",
      comment:
        "Perfect relaxation escape. Lake Kivu is stunning. The kayaking and island tour were excellent additions.",
      helpfulCount: 15,
    },
  });

  console.log("✨ Seed data completed successfully!");
  console.log("\n📊 Summary:");
  console.log(`✓ ${3} users created (1 admin, 2 planners)`);
  console.log(`✓ ${2} regular users created`);
  console.log(`✓ ${4} Rwanda tourism itineraries created`);
  console.log(`✓ ${2} sample bookings created`);
  console.log(`✓ ${2} sample reviews created`);
  console.log(
    "\n🚀 Ready to launch CitePlus Rwanda Tourism Platform!"
  );
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
