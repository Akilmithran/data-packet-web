export interface City {
  id: string;
  name: string;
  lat: number;
  lon: number;
  /** true for the small set of cities used in the primary demo journey */
  primary?: boolean;
}

// Coordinates are approximate — this is a stylized instrument, not a GPS.
export const CITIES: Record<string, City> = {
  coimbatore: { id: "coimbatore", name: "COIMBATORE", lat: 11.0, lon: 76.96, primary: true },
  mumbai: { id: "mumbai", name: "MUMBAI", lat: 19.08, lon: 72.88, primary: true },
  dubai: { id: "dubai", name: "DUBAI", lat: 25.2, lon: 55.27, primary: true },
  frankfurt: { id: "frankfurt", name: "FRANKFURT-07", lat: 50.11, lon: 8.68, primary: true },
  amsterdam: { id: "amsterdam", name: "AMSTERDAM", lat: 52.37, lon: 4.9, primary: true },

  london: { id: "london", name: "LONDON", lat: 51.51, lon: -0.13 },
  marseille: { id: "marseille", name: "MARSEILLE", lat: 43.3, lon: 5.37 },
  cairo: { id: "cairo", name: "CAIRO", lat: 30.04, lon: 31.24 },
  singapore: { id: "singapore", name: "SINGAPORE", lat: 1.35, lon: 103.82 },
  tokyo: { id: "tokyo", name: "TOKYO", lat: 35.68, lon: 139.69 },
  newyork: { id: "newyork", name: "NEW YORK", lat: 40.71, lon: -74.0 },
  sanfrancisco: { id: "sanfrancisco", name: "SAN FRANCISCO", lat: 37.77, lon: -122.42 },
  saopaulo: { id: "saopaulo", name: "SÃO PAULO", lat: -23.55, lon: -46.63 },
  capetown: { id: "capetown", name: "CAPE TOWN", lat: -33.92, lon: 18.42 },
  sydney: { id: "sydney", name: "SYDNEY", lat: -33.87, lon: 151.21 },
  chennai: { id: "chennai", name: "CHENNAI", lat: 13.08, lon: 80.27 },
  reykjavik: { id: "reykjavik", name: "REYKJAVÍK", lat: 64.15, lon: -21.94 },
  moscow: { id: "moscow", name: "MOSCOW", lat: 55.76, lon: 37.62 },
};

export const NETWORK_NODE_IDS = Object.keys(CITIES);
