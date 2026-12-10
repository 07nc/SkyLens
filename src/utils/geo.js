const R = 6371;
const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

function toCoords(point) {
    if (!point) return null;
    const [rawLat, rawLon] = Array.isArray(point)
        ? point
        : [point.lat ?? point.latitude, point.lon ?? point.longitude];
    const lat = Number(rawLat);
    const lon = Number(rawLon);
    if (rawLat == null || rawLon == null || !Number.isFinite(lat) || !Number.isFinite(lon)) {
        return null;
    }
    return { lat, lon };
}

const toRad = (deg) => (deg * Math.PI) / 180;

export function haversineKm(a, b) {
    const p1 = toCoords(a);
    const p2 = toCoords(b);
    if (!p1 || !p2) return null;

    const dLat = toRad(p2.lat - p1.lat);
    const dLon = toRad(p2.lon - p1.lon);
    const h =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(p1.lat)) * Math.cos(toRad(p2.lat)) * Math.sin(dLon / 2) ** 2;

    return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function bearingDeg(a, b) {
    const p1 = toCoords(a);
    const p2 = toCoords(b);
    if (!p1 || !p2) return null;

    const lat1 = toRad(p1.lat);
    const lat2 = toRad(p2.lat);
    const dLon = toRad(p2.lon - p1.lon);
    const y = Math.sin(dLon) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);

    return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

export function compassDirection(deg) {
    if (!Number.isFinite(deg)) return 'N';
    return DIRS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

export function elevationAngleDeg(altitudeMeters, distanceKm) {
    if (!Number.isFinite(altitudeMeters) || !Number.isFinite(distanceKm) || distanceKm < 0) {
        return null;
    }
    return Math.atan2(altitudeMeters, distanceKm * 1000) * (180 / Math.PI);
}
