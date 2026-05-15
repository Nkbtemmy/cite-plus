// Reference imagery sourced from visitrwanda.com.
// Seed/backfill catalog grouped by itinerary bucket.

const HOST = "https://visitrwanda.com/wp-content/uploads";

export const visitRwandaImages = {
  gorillas: {
    cover: `${HOST}/fly-images/1544/Visit-Rwanda-Kwita-Izina-Baby-Gorilla-3-1920x1280.jpg`,
    gallery: [
      `${HOST}/fly-images/1544/Visit-Rwanda-Kwita-Izina-Baby-Gorilla-3-1920x1280.jpg`,
      `${HOST}/fly-images/1545/Visit-Rwanda-Kwita-Izina-Baby-Gorilla-2-1920x1280.jpg`,
      `${HOST}/fly-images/1183/Visit-Rwanda_-Volcanoes-National-Park-Silverback-in-Bamboo-1920x1280.jpg`,
      `${HOST}/fly-images/1579/Visit-Rwanda-Gorilla-Infant-Swing-1920x1280.jpg`,
      `${HOST}/fly-images/1553/Visit-Rwanda-Gorilla-Guide-1920x1280.jpg`,
      `${HOST}/fly-images/1556/Visit-Rwanda-Gorilla-Walk-Up-1920x1280.jpg`,
      `${HOST}/fly-images/1562/Visit-Rwanda-Gorilla-Trackers-1920x1280.jpg`,
      `${HOST}/fly-images/1641/Visit-Rwanda-Volcano-700x467.jpg`,
    ],
  },
  lakeKivu: {
    cover: `${HOST}/fly-images/1181/Visit-Rwanda_-Lake-Kivu-Drone-of-Islands-1920x1439.jpg`,
    gallery: [
      `${HOST}/fly-images/1181/Visit-Rwanda_-Lake-Kivu-Drone-of-Islands-1920x1439.jpg`,
      `${HOST}/fly-images/1265/Visit-Rwanda-Rubavu-Beach-Credit-Jule-Lumma-1920x1280.jpg`,
      `${HOST}/fly-images/1639/Visit-Rwanda-Singing-Fishermen-1920x1280.jpg`,
      `${HOST}/fly-images/1659/Visit-Rwanda-Kingfisher-Kayaking-1920x1079.jpg`,
      `${HOST}/fly-images/1654/Visit-Rwanda_-Lake-Kivu-Kayak-to-Islands-1-700x394.jpg`,
      `${HOST}/fly-images/1667/Visit-Rwanda_-Congo-Nile-Trail-bike-700x467.jpg`,
      `${HOST}/fly-images/1608/Visit-Rwanda-Helicopter-Safari-Charter-700x525.jpg`,
    ],
  },
  kigali: {
    cover: `${HOST}/fly-images/1203/Visit-Rwanda_-Kigali-Skyline-to-CBD-700x467.jpg`,
    gallery: [
      `${HOST}/fly-images/1203/Visit-Rwanda_-Kigali-Skyline-to-CBD-700x467.jpg`,
      `${HOST}/fly-images/1238/Visit-Rwanda-Kings-Palace-Nyanza-Front-1-700x467.jpg`,
      `${HOST}/fly-images/1248/Visit-Rwanda-Huye-Town-700x467.jpg`,
      `${HOST}/fly-images/1297/Visit-Rwanda-Kibeho-Church-Credit-Elena-Hermosa-700x467.jpg`,
      `${HOST}/fly-images/1642/Visit-Rwanda-NH_OO_Lifestyle_Man_Jogging_2289_MASTER-1280x853.jpg`,
      `${HOST}/fly-images/14458/Angelique-Nikuze-700x466.jpg`,
      `${HOST}/fly-images/1678/Visit-Rwanda-Cricket-For-Hope-700x364.jpg`,
    ],
  },
  coffee: {
    cover: `${HOST}/fly-images/1752/Green-coffee-beans-700x467.jpg`,
    gallery: [
      `${HOST}/fly-images/1752/Green-coffee-beans-700x467.jpg`,
      `${HOST}/fly-images/1465/Visit-Rwanda-Bisate-11-1280x853.jpg`,
      `${HOST}/fly-images/1523/Visit-Rwanda-Musanze-Drone-Sunset-700x525.jpg`,
      `${HOST}/fly-images/1314/Visit-Rwanda-Rusizi-District-700x467.jpg`,
      `${HOST}/fly-images/181/rwanda-16-700x466.jpg`,
      `${HOST}/fly-images/1611/Musanze-Caves-700x466.jpg`,
      `${HOST}/fly-images/1617/Visit-Rwanda-Paramotoring-Huye-700x467.jpg`,
    ],
  },
  parks: {
    cover: `${HOST}/fly-images/1418/Visit-Rwanda-Akagera-Lion-in-Tree-1-e1533313181412-700x461.jpg`,
    gallery: [
      `${HOST}/fly-images/1418/Visit-Rwanda-Akagera-Lion-in-Tree-1-e1533313181412-700x461.jpg`,
      `${HOST}/fly-images/1433/Visit-Rwanda-Akagera-Three-Zebra-700x467.jpg`,
      `${HOST}/fly-images/1336/Visit-Rwanda-NH_OO_Activities_Chimpanzee_Trek_6853_MASTER-700x467.jpg`,
      `${HOST}/fly-images/1709/Variable-Sunbrird-Nyungwe-Gisakura-ICS-700x455.jpg`,
      `${HOST}/fly-images/1981/Visit-Rwanda-NH_OO_Activities_Canopy_Walk_2918_MASTER-700x467.jpg`,
      `${HOST}/fly-images/1636/Visit-Rwanda-Canopy-Walkway-Trail-700x467.jpg`,
      `${HOST}/fly-images/1703/Visit-Rwanda_-Lake-Ihema-Bird-Flying-1-1280x853.jpg`,
    ],
  },
};

// Used by the backfill pass for itineraries that don't match a named bucket.
export const visitRwandaGenericGallery = [
  visitRwandaImages.gorillas.cover,
  visitRwandaImages.lakeKivu.cover,
  visitRwandaImages.kigali.cover,
  visitRwandaImages.parks.cover,
  visitRwandaImages.coffee.cover,
  `${HOST}/fly-images/1465/Visit-Rwanda-Bisate-11-1280x853.jpg`,
];
