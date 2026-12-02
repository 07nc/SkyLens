import { useState, useEffect } from 'react';
import { fetchFlightDetails } from '../services/flightDetailsService';
import { fetchAircraftPhoto } from '../services/planespottersService';

export function useFlightDetails(flight, includePhoto = false) {
    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(false);
    const [photo, setPhoto] = useState(null);

    const flightId = flight ? flight.id : null;
    const callsign = flight ? flight.callsign : null;
    const registration = flight ? flight.registration : null;
    const aircraftType = flight ? flight.aircraftType : null;
    const aircraftDesc = flight ? flight.aircraftDesc : null;

    useEffect(() => {
        if (!flightId) return;

        let cancelled = false;
        const flightInfo = { registration, aircraftType, aircraftDesc };

        async function loadDetails() {
            setLoading(true);
            setDetails(null);
            setPhoto(null);

            try {
                const data = await fetchFlightDetails(flightId, callsign, flightInfo);
                if (cancelled) return;
                setDetails(data);
                setLoading(false);

                if (includePhoto) {
                    const reg = (data && data.registration) || registration;
                    const photoData = await fetchAircraftPhoto(reg, flightId);
                    if (!cancelled) setPhoto(photoData);
                }
            } catch (err) {
                console.error('Error fetching details:', err);
                if (!cancelled) setLoading(false);
            }
        }

        loadDetails();

        return () => {
            cancelled = true;
        };
    }, [flightId, callsign, registration, aircraftType, aircraftDesc, includePhoto]);

    return { details, loading, photo };
}
