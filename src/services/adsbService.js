const POLL_INTERVAL_MS = 15000;
const MIN_REQUEST_GAP_MS = 1250;

// Staggered 250 NM hubs covering all Indian airspace (Kashmir to Kanyakumari, Gujarat to Northeast)
const INDIA_HUBS = [
    { name: "Srinagar", lat: 33.50, lon: 76.00 },
    { name: "Delhi", lat: 28.55, lon: 77.10 },
    { name: "Ahmedabad", lat: 23.07, lon: 72.63 },
    { name: "Nagpur", lat: 22.00, lon: 78.50 },
    { name: "Mumbai", lat: 19.09, lon: 72.87 },
    { name: "Hyderabad", lat: 16.50, lon: 79.00 },
    { name: "Coimbatore", lat: 11.50, lon: 77.50 },
    { name: "Kolkata", lat: 22.65, lon: 88.45 },
    { name: "Guwahati", lat: 26.10, lon: 91.58 }
];

let lastRequestTime = 0;
let adsbFiCooldownUntil = 0;
let adsbFiConsecutiveFailures = 0;

function sleep(ms, signal) {
    return new Promise((resolve, reject) => {
        if (signal?.aborted) {
            reject(new DOMException("Aborted", "AbortError"));
            return;
        }
        const timer = setTimeout(resolve, ms);
        signal?.addEventListener("abort", () => {
            clearTimeout(timer);
            reject(new DOMException("Aborted", "AbortError"));
        }, { once: true });
    });
}

async function waitForRateLimit(signal) {
    const elapsed = Date.now() - lastRequestTime;
    if (elapsed < MIN_REQUEST_GAP_MS) {
        await sleep(MIN_REQUEST_GAP_MS - elapsed, signal);
    }
    lastRequestTime = Date.now();
}

function parseFlightData(rawData) {
    const list = rawData?.aircraft || rawData?.ac;
    if (!Array.isArray(list)) return [];

    return list
        .filter(ac => ac.lat != null && ac.lon != null &&
            ac.lat >= 6.5 && ac.lat <= 37.5 && ac.lon >= 68.0 && ac.lon <= 97.5)
        .map(ac => {
            const onGround = ac.alt_baro === "ground" || ac.alt_geom === "ground" || ac.alt_baro <= 0;
            const altitude = typeof ac.alt_baro === "number" ? ac.alt_baro * 0.3048 : (onGround ? 0 : null);

            return {
                id: ac.hex,
                callsign: ac.flight?.trim() || ac.r?.trim() || "Unknown",
                latitude: ac.lat,
                longitude: ac.lon,
                altitude,
                speed: ac.gs != null ? ac.gs * 0.514444 : null,
                heading: ac.track ?? 0,
                onGround: Boolean(onGround),
                registration: ac.r?.trim() || null,
                aircraftType: ac.t?.trim() || null,
                aircraftDesc: ac.desc?.trim() || null,
                verticalRate: ac.baro_rate ?? ac.geom_rate ?? 0,
                squawk: ac.squawk || null
            };
        });
}

export async function getLiveFlights(signal, onPartial) {
    const flightMap = new Map();

    for (let i = 0; i < INDIA_HUBS.length; i++) {
        if (signal?.aborted) break;

        await waitForRateLimit(signal);

        const { name, lat, lon } = INDIA_HUBS[i];
        const adsbFiUrl = `/api/adsbfi/api/v2/lat/${lat}/lon/${lon}/dist/250`;
        const adsbLolUrl = `/api/adsb/v2/lat/${lat}/lon/${lon}/dist/250`;

        try {
            let res = null;
            const useAdsbFi = Date.now() >= adsbFiCooldownUntil;

            if (useAdsbFi) {
                res = await fetch(adsbFiUrl, { signal });
                if (res.ok) {
                    adsbFiConsecutiveFailures = 0;
                } else {
                    adsbFiConsecutiveFailures++;
                    console.warn(`adsb.fi hub ${name} returned HTTP ${res.status}, falling back to adsb.lol`);
                    if (adsbFiConsecutiveFailures >= 2) {
                        adsbFiCooldownUntil = Date.now() + 60000;
                    }
                    await waitForRateLimit(signal);
                    res = await fetch(adsbLolUrl, { signal });
                }
            } else {
                res = await fetch(adsbLolUrl, { signal });
            }

            if (!res || !res.ok) {
                console.warn(`adsb fallback hub ${name} returned HTTP ${res?.status}`);
                continue;
            }
            const data = await res.json();
            const parsed = parseFlightData(data);
            for (const flight of parsed) {
                if (flight.id) {
                    flightMap.set(flight.id, flight);
                }
            }
            if (onPartial && !signal?.aborted) {
                onPartial(Array.from(flightMap.values()));
            }
        } catch (err) {
            if (err.name === "AbortError") throw err;
            console.warn(`adsb.fi hub ${name} fetch failed:`, err);
        }
    }

    return Array.from(flightMap.values());
}

export function startFlightPolling(setLiveFlights) {
    const controller = new AbortController();
    let timeoutId = null;
    let isFirstCycle = true;

    const update = async () => {
        try {
            const onPartial = isFirstCycle ? (flights) => setLiveFlights(flights) : null;
            const flights = await getLiveFlights(controller.signal, onPartial);
            if (!controller.signal.aborted) {
                setLiveFlights(flights);
                isFirstCycle = false;
            }
        } catch (error) {
            if (error.name !== "AbortError") {
                console.error("adsb.fi polling error:", error);
            }
        } finally {
            if (!controller.signal.aborted) {
                timeoutId = setTimeout(update, POLL_INTERVAL_MS);
            }
        }
    };

    update();

    return () => {
        controller.abort();
        if (timeoutId) clearTimeout(timeoutId);
    };
}
