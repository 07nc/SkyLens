import { useFlights } from '../../context/FlightContext';

function getDistanceKm(lat1, lon1, lat2, lon2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function AirportTrafficBoard({ airport }) {
    const { liveFlights, setSelectedFlightID } = useFlights();

    const arrivals = [];
    const departures = [];
    const onGround = [];

    for (const flight of liveFlights) {
        const dist = getDistanceKm(airport.lat, airport.lon, flight.latitude, flight.longitude);
        if (flight.onGround && dist <= 8) {
            onGround.push(flight);
        } else if (!flight.onGround && dist <= 60) {
            if (flight.verticalRate < -100) arrivals.push(flight);
            else if (flight.verticalRate > 100) departures.push(flight);
        }
    }

    const groups = [
        { title: 'Arrivals', flights: arrivals },
        { title: 'Departures', flights: departures },
        { title: 'On Ground', flights: onGround }
    ];

    return (
        <div style={styles.container}>
            {groups.map(({ title, flights }) => (
                <div key={title} style={styles.group}>
                    <div style={styles.heading}>
                        {title} ({flights.length})
                    </div>

                    {flights.length === 0 && <div style={styles.empty}>None</div>}

                    <div style={styles.list}>
                        {flights.map((flight) => (
                            <button
                                key={flight.id}
                                onClick={() => setSelectedFlightID(flight.id)}
                                style={styles.flightBtn}
                            >
                                <span style={styles.aircraftName}>
                                    {flight.aircraftDesc || flight.aircraftType || flight.callsign}
                                </span>
                                <span style={styles.callsignBadge}>{flight.callsign}</span>
                            </button>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

const styles = {
    container: { marginTop: '16px', borderTop: '1px solid #26313d', paddingTop: '14px' },
    group: { marginBottom: '16px' },
    heading: { fontSize: '14px', fontWeight: '700', color: '#f1f5f9', marginBottom: '8px', letterSpacing: '0.3px' },
    empty: { fontSize: '12px', color: '#64748b' },
    list: { display: 'flex', flexDirection: 'column', gap: '8px' },
    flightBtn: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '10px',
        width: '100%',
        padding: '10px 12px',
        backgroundColor: '#1a0709',
        border: '1px solid #2e3b4a',
        borderRadius: '10px',
        color: '#f1f5f9',
        cursor: 'pointer',
        fontSize: '13px',
        textAlign: 'left',
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.35)'
    },
    aircraftName: { fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
    callsignBadge: {
        fontSize: '11px',
        fontWeight: '700',
        color: '#38bdf8',
        backgroundColor: '#0c2d48',
        padding: '3px 8px',
        borderRadius: '6px',
        flexShrink: 0
    }
};
