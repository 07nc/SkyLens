import { Polyline } from 'react-leaflet';
import { useFlights } from '../../context/FlightContext';

export default function FlightTrail() {
    const { selectedFlightID, flightTrails } = useFlights();
    const points = selectedFlightID ? flightTrails[selectedFlightID] : null;

    if (!points || points.length < 2) return null;

    return (
        <Polyline
            positions={points}
            pathOptions={{ color: '#38bdf8', weight: 3, opacity: 0.85 }}
        />
    );
}
