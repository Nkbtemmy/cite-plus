// Reference imagery sourced from visitrwanda.com.
// Mirror of the landing-page dataset, kept separate because the two apps
// build independently and don't share modules.

const HOST = 'https://visitrwanda.com/wp-content/uploads';

export const visitRwandaCredit = 'Reference imagery sourced from visitrwanda.com';

export const visitRwandaImages = {
  gorillas: {
    hero: `${HOST}/fly-images/1183/Visit-Rwanda_-Volcanoes-National-Park-Silverback-in-Bamboo-1920x1280.jpg`,
    gallery: [
      `${HOST}/fly-images/1544/Visit-Rwanda-Kwita-Izina-Baby-Gorilla-3-1920x1280.jpg`,
      `${HOST}/fly-images/1553/Visit-Rwanda-Gorilla-Guide-1920x1280.jpg`,
      `${HOST}/fly-images/1562/Visit-Rwanda-Gorilla-Trackers-1920x1280.jpg`,
    ],
  },
  lakeKivu: {
    hero: `${HOST}/fly-images/1181/Visit-Rwanda_-Lake-Kivu-Drone-of-Islands-1920x1439.jpg`,
  },
  kigali: {
    hero: `${HOST}/fly-images/1203/Visit-Rwanda_-Kigali-Skyline-to-CBD-700x467.jpg`,
  },
};

// Default brand panel hero — Kigali skyline reads as "running a business"
// for the planner/admin sign-in surface.
export const dashboardBrandHero = visitRwandaImages.kigali.hero;
