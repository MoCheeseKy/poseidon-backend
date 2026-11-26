const EARTH_RADIUS_METERS = 6371000.0;

export function isValidCoordinate(lat: number, lng: number): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (lat < -90.0 || lat > 90.0) return false;
  if (lng < -180.0 || lng > 180.0) return false;
  if (lat === 0.0 && lng === 0.0) return false;
  return true;
}

function degreesToRadians(degrees: number): number {
  return degrees * (Math.PI / 180.0);
}

export function calculateStraightLineDistanceMeters(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number,
): number {
  if (!isValidCoordinate(startLat, startLng) || !isValidCoordinate(endLat, endLng)) {
    return Number.NaN;
  }

  const dLat = degreesToRadians(endLat - startLat);
  const dLon = degreesToRadians(endLng - startLng);
  const lat1Rad = degreesToRadians(startLat);
  const lat2Rad = degreesToRadians(endLat);

  const sinHalfLat = Math.sin(dLat / 2.0);
  const sinHalfLon = Math.sin(dLon / 2.0);

  const a =
    sinHalfLat * sinHalfLat +
    Math.cos(lat1Rad) * Math.cos(lat2Rad) * (sinHalfLon * sinHalfLon);
  const clampedA = Math.min(1.0, Math.max(0.0, a));
  const c = 2.0 * Math.atan2(Math.sqrt(clampedA), Math.sqrt(1.0 - clampedA));

  return EARTH_RADIUS_METERS * c;
}

export function formatStraightLineDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) {
    return 'Jarak belum tersedia';
  }
  const rounded = Math.round(meters);
  if (rounded < 1000) {
    return `±${rounded} m garis lurus`;
  }
  const km = (meters / 1000.0).toFixed(1).replace('.', ',');
  return `±${km} km garis lurus`;
}
