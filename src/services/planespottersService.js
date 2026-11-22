export async function fetchAircraftPhoto(registration, hexId) {
    const endpoints = [];
    if (registration && registration !== 'N12345') {
        endpoints.push(`https://api.planespotters.net/pub/photos/reg/${encodeURIComponent(registration)}`);
    }
    if (hexId) {
        endpoints.push(`https://api.planespotters.net/pub/photos/hex/${encodeURIComponent(hexId)}`);
    }

    if (endpoints.length === 0) {
        return null;
    }

    for (const url of endpoints) {
        try {
            const response = await fetch(url);

            if (!response.ok) {
                console.error('Planespotters API error:', response.status);
                continue;
            }

            const data = await response.json();

            if (!data.photos || data.photos.length === 0) {
                continue;
            }

            const photo = data.photos[0];

            let imageUrl = null;
            if (photo.thumbnail_large) {
                imageUrl = photo.thumbnail_large.src;
            } else if (photo.thumbnail) {
                imageUrl = photo.thumbnail.src;
            }

            if (imageUrl) {
                return {
                    imageUrl: imageUrl,
                    photographer: photo.photographer || 'Unknown',
                    link: photo.link || 'https://www.planespotters.net',
                };
            }
        } catch (error) {
            console.error('Planespotters fetch failed:', error);
        }
    }

    return null;
}
