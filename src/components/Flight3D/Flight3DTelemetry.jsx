import airportsData from '../../data/airports.json';
import { useFlightDetails } from '../../hooks/useFlightDetails';

const subStyle = { fontSize: '11px', color: '#cbd5e1', marginTop: '2px' };

function getCityName(code, airportInfo) {
    const match = code && airportsData.find((a) => a.iata === code || a.icao === code);
    return match?.city || airportInfo?.municipality || airportInfo?.city || airportInfo?.name || '';
}

function AirportStop({ code, city }) {
    return (
        <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: '700', fontSize: '14px', lineHeight: 1.2 }}>{code}</div>
            {city && <div style={subStyle}>{city}</div>}
        </div>
    );
}

function DockStat({ label, value }) {
    return (
        <>
            <div className="flight3d-dock-divider" />
            <div>
                <div style={{ fontWeight: '600', lineHeight: 1.2 }}>{value}</div>
                <div style={subStyle}>{label}</div>
            </div>
        </>
    );
}

export default function Flight3DTelemetry({ flight }) {
    const { details, loading } = useFlightDetails(flight, false);

    const modelName = `${details?.manufacturer || ''} ${details?.model || ''}`.trim();
    const aircraftName = modelName || flight.aircraftDesc || flight.aircraftType || (loading ? 'Loading...' : 'Unknown Aircraft');

    const route = details?.route;
    const hasRoute = route && route.length >= 2;
    const fromCode = hasRoute ? route[0] : (loading ? '...' : 'N/A');
    const toCode = hasRoute ? route[route.length - 1] : (loading ? '...' : 'N/A');
    const fromCity = hasRoute ? getCityName(fromCode, details.origin) : '';
    const toCity = hasRoute ? getCityName(toCode, details.destination) : '';

    const airline = details?.airline && details.airline !== 'Unknown' ? details.airline : '';
    const reg = details?.registration && details.registration !== 'Unknown'
        ? details.registration
        : (flight.registration || '');

    return (
        <div className="flight3d-dock" onMouseDown={(e) => e.stopPropagation()}>
            <div>
                <div style={{ fontWeight: '700', fontSize: '15px', color: '#FF2A55', lineHeight: 1.2 }}>
                    {flight.callsign}
                </div>
                {airline && <div style={subStyle}>{airline}</div>}
            </div>

            <div className="flight3d-dock-divider" />

            <div>
                <div style={{ fontWeight: '600', color: '#f8fafc', lineHeight: 1.2 }}>{aircraftName}</div>
                {reg && <div style={subStyle}>{reg}</div>}
            </div>

            <div className="flight3d-dock-divider" />

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <AirportStop code={fromCode} city={fromCity} />
                <span style={{ color: '#FF2A55', fontWeight: '700' }}>→</span>
                <AirportStop code={toCode} city={toCity} />
            </div>

            <DockStat label="Speed" value={flight.speed ? `${Math.round(flight.speed)} m/s` : 'N/A'} />
            <DockStat label="Altitude" value={flight.altitude ? `${Math.round(flight.altitude)} m` : 'Ground'} />
            <DockStat label="Heading" value={`${Math.round(flight.heading || 0)}°`} />
        </div>
    );
}