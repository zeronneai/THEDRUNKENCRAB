// Single source of truth for business info. Source: thedrunkencrab.com (Nov 2026).
export const SITE = {
  name: "The Drunken Crab",
  tagline: "Your Favorite Neighborhood Crab Shack!",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://thedrunkencrab.vercel.app",
  email: "info@thedrunkencrab.com",
  timezone: "America/Los_Angeles",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
} as const;

export type Hours = Record<number, { open: string; close: string } | null>; // 0 = Sunday, 24h
export type Location = { id: string; name: string; street: string; city: string; state: string; zip: string; phone: string; tel: string; maps: string; hours: Hours; ordering: boolean };

export const LOCATIONS: Location[] = [
  {
    id: "noho", name: "North Hollywood", street: "13350 Sherman Way", city: "North Hollywood", state: "CA", zip: "91605",
    phone: "(818) 982-9000", tel: "+18189829000",
    maps: "https://www.google.com/maps/search/?api=1&query=The+Drunken+Crab+13350+Sherman+Way+North+Hollywood+CA+91605",
    hours: { 0: { open: "12:00", close: "21:30" }, 1: { open: "12:00", close: "21:30" }, 2: { open: "12:00", close: "21:30" }, 3: { open: "12:00", close: "21:30" }, 4: { open: "12:00", close: "21:30" }, 5: { open: "12:00", close: "22:30" }, 6: { open: "12:00", close: "22:30" } },
    ordering: true,
  },
  {
    id: "sb", name: "Santa Barbara", street: "416 State Street", city: "Santa Barbara", state: "CA", zip: "93101",
    phone: "(805) 845-2986", tel: "+18058452986",
    maps: "https://www.google.com/maps/search/?api=1&query=The+Drunken+Crab+416+State+Street+Santa+Barbara+CA+93101",
    // CONFIRM Friday: the current site lists both 3:30 PM and 4:00 PM as opening time.
    hours: { 0: { open: "12:00", close: "21:30" }, 1: null, 2: { open: "15:30", close: "21:30" }, 3: { open: "15:30", close: "21:30" }, 4: { open: "15:30", close: "21:30" }, 5: { open: "15:30", close: "21:30" }, 6: { open: "12:00", close: "21:30" } },
    ordering: false, // online ordering in this build uses the North Hollywood menu
  },
];
export const MAIN = LOCATIONS[0];
