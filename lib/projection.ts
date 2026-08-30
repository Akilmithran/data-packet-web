// Simple equirectangular projection, cropped to the inhabited band of latitudes
// so the map doesn't waste space on empty poles.
const LAT_MIN = -58;
const LAT_MAX = 78;

export function project(
  lon: number,
  lat: number,
  width: number,
  height: number
): { x: number; y: number } {
  const x = ((lon + 180) / 360) * width;
  const clampedLat = Math.max(LAT_MIN, Math.min(LAT_MAX, lat));
  const y = ((LAT_MAX - clampedLat) / (LAT_MAX - LAT_MIN)) * height;
  return { x, y };
}

export function projectPath(
  points: [number, number][],
  width: number,
  height: number
): { x: number; y: number }[] {
  return points.map(([lon, lat]) => project(lon, lat, width, height));
}
