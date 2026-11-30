export async function fetchAircraftPhoto(registration, icao24) {
    const endpoints = [];
    if (registration && registration !== 'Unknown') {
        endpoints.push(`/planespotters/pub/photos/reg/${encodeURIComponent(registration)}`);
    }
    if (icao24) {
        endpoints.push(`/planespotters/pub/photos/hex/${encodeURIComponent(icao24)}`);
    }

    for (const url of endpoints) {
        try {
            const response = await fetch(url);
            if (!response.ok) continue;

            const data = await response.json();
            if (!data.photos || data.photos.length === 0) continue;

            const photo = data.photos[0];
            const imageUrl = photo.thumbnail_large?.src || photo.thumbnail?.src || null;
            if (!imageUrl) continue;

            return {
                imageUrl,
                photographer: photo.photographer || 'Unknown',
                link: photo.link || 'https://www.planespotters.net',
            };
        } catch (error) {
            console.error('Planespotters fetch failed:', error);
        }
    }

    return null;
}
