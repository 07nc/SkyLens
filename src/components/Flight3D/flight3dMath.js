export const TILE_URL =
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

export function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
}

export function getClimbPitch(verticalRateFpm = 0) {
    return clamp(verticalRateFpm / 10000, -0.2, 0.2);
}

export function getPlaneScale(zoom) {
    return clamp(1150 * Math.pow(2, 15.2 - zoom), 500, 12000);
}

export function getNearbyTileUrls(lat, lon, zoom, radius = 1) {
    const z = clamp(Math.round(zoom), 0, 17);
    const n = Math.pow(2, z);
    const centerX = Math.floor(((lon + 180) / 360) * n);
    const latRad = (clamp(lat, -85, 85) * Math.PI) / 180;
    const centerY = Math.floor(
        ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n
    );

    const urls = [];
    for (let dx = -radius; dx <= radius; dx++) {
        for (let dy = -radius; dy <= radius; dy++) {
            const x = centerX + dx;
            const y = centerY + dy;
            if (x < 0 || x >= n || y < 0 || y >= n) continue;
            urls.push(TILE_URL.replace('{z}', z).replace('{y}', y).replace('{x}', x));
        }
    }
    return urls;
}

export function getTimeLighting(timeMode, now = new Date()) {
    let factor = 1;
    let period = 'day';

    if (timeMode === 'night') {
        factor = 0;
        period = 'night';
    } else if (timeMode === 'evening') {
        factor = 0.35;
        period = 'evening';
    } else if (timeMode === 'current') {
        const hour = now.getHours() + now.getMinutes() / 60;
        if (hour < 5.5 || hour >= 19.5) {
            factor = 0;
            period = 'night';
        } else if (hour < 8) {
            factor = (hour - 5.5) / 2.5;
            period = 'morning';
        } else if (hour > 16.5) {
            factor = (19.5 - hour) / 3;
            period = 'evening';
        }
    }

    let lightColor = '#93c5fd';
    if (factor >= 0.85) lightColor = '#ffffff';
    else if (factor >= 0.2) lightColor = '#fdba74';

    let skyColor = '#38bdf8';
    let horizonColor = '#e0f2fe';
    let fogColor = '#dbeafe';

    if (period === 'morning') {
        skyColor = factor < 0.4 ? '#1e3a5f' : '#3b82f6';
        horizonColor = factor < 0.4 ? '#fb923c' : '#fed7aa';
        fogColor = '#fed7aa';
    } else if (period === 'evening') {
        skyColor = factor < 0.4 ? '#1e1b4b' : '#3b82f6';
        horizonColor = factor < 0.4 ? '#f97316' : '#fdba74';
        fogColor = '#fdba74';
    } else if (period === 'night') {
        skyColor = '#020617';
        horizonColor = '#0f172a';
        fogColor = '#0f172a';
    }

    return {
        brightness: 0.18 + 0.82 * factor,
        saturation: -0.35 * (1 - factor),
        contrast: 0.25 * (1 - factor),
        ambient: 0.55 + 0.95 * factor,
        sun: 0.8 + 1.2 * factor,
        lightColor,
        skyColor,
        horizonColor,
        fogColor,
    };
}