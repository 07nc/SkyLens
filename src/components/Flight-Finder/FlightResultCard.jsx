import { Fragment, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFlights } from "../../context/FlightContext";
import { fetchAircraftPhoto } from "../../services/planespottersService";
import { fetchAirportWeather } from "../../services/weatherService";
import { haversineKm } from "../../utils/geo";
import airportsData from "../../data/airports.json";

function findAirport(code) {
    if (!code) return null;
    const clean = code.trim().toUpperCase();
    return airportsData.find((a) => a.iata === clean || a.icao === clean) || null;
}

function ExpandedFlightDetails({ flight, liveMatch }) {
    const navigate = useNavigate();
    const { setSelectedFlightID } = useFlights();
    const [photo, setPhoto] = useState(null);
    const [originWeather, setOriginWeather] = useState(null);
    const [destWeather, setDestWeather] = useState(null);
    const [loading, setLoading] = useState(true);

    const reg = liveMatch?.registration || flight.registration || null;
    const hexId = liveMatch?.id || flight.hexId || null;

    useEffect(() => {
        let cancelled = false;
        Promise.all([
            reg || hexId ? fetchAircraftPhoto(reg, hexId) : Promise.resolve(null),
            flight.origin ? fetchAirportWeather(flight.origin) : Promise.resolve(null),
            flight.destination ? fetchAirportWeather(flight.destination) : Promise.resolve(null),
        ])
            .then(([photoData, origW, destW]) => {
                if (cancelled) return;
                setPhoto(photoData);
                setOriginWeather(origW);
                setDestWeather(destW);
                setLoading(false);
            })
            .catch(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [reg, hexId, flight.origin, flight.destination]);

    const origAirport = findAirport(flight.origin);
    const destAirport = findAirport(flight.destination);
    const distanceKm = origAirport && destAirport ? haversineKm(origAirport, destAirport) : null;
    const estMinutes = distanceKm ? Math.round((distanceKm / 780) * 60 + 20) : null;

    return (
        <div className="finder-detail-card">
            <div className="finder-detail-grid">
                <div className="finder-detail-photo-box">
                    {loading && !photo ? (
                        <div className="finder-skeleton">Loading photo...</div>
                    ) : photo?.imageUrl ? (
                        <a href={photo.link} target="_blank" rel="noreferrer" className="finder-photo-link">
                            <img src={photo.imageUrl} alt={flight.aircraft || flight.flightNumber} className="finder-photo-img" />
                            <span className="finder-photo-credit">Photo © {photo.photographer}</span>
                        </a>
                    ) : (
                        <div className="finder-photo-empty">No aircraft photo</div>
                    )}
                </div>

                <div className="finder-meta-section">
                    <div className="finder-meta-title">Route Info</div>
                    <div className="finder-meta-row">
                        <span>Route</span>
                        <strong>{flight.origin || "—"} → {flight.destination || "—"}</strong>
                    </div>
                    {distanceKm != null && (
                        <div className="finder-meta-row">
                            <span>Distance</span>
                            <strong>{Math.round(distanceKm).toLocaleString()} km</strong>
                        </div>
                    )}
                    {estMinutes != null && (
                        <div className="finder-meta-row">
                            <span>Est. Duration</span>
                            <strong>{Math.floor(estMinutes / 60)}h {estMinutes % 60}m</strong>
                        </div>
                    )}
                </div>

                <div className="finder-weather-cards">
                    {[
                        { label: "Origin", code: flight.origin, data: originWeather },
                        { label: "Destination", code: flight.destination, data: destWeather },
                    ].map(({ label, code, data }) => (
                        <div key={label} className="finder-weather-mini">
                            <div className="finder-weather-head">
                                <span>{label}</span>
                                <strong>{code || "N/A"}</strong>
                            </div>
                            {data ? (
                                <div className="finder-weather-body">
                                    <span>{data.weatherIcon} {data.temperature}°C · {data.weatherText}</span>
                                    <span className="finder-weather-sub">
                                        {data.windSpeed} km/h {data.windDirection}
                                    </span>
                                </div>
                            ) : (
                                <div className="finder-weather-sub">
                                    {loading ? "Loading..." : "Weather unavailable"}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {liveMatch && (
                <div className="finder-detail-actions">
                    <button
                        type="button"
                        className="finder-action-btn primary"
                        onClick={() => {
                            setSelectedFlightID(liveMatch.id);
                            navigate("/");
                        }}
                    >
                        Track on Radar
                    </button>
                    <button
                        type="button"
                        className="finder-action-btn secondary"
                        onClick={() => navigate(`/flight/${liveMatch.id}/3d`)}
                    >
                        Open 3D View
                    </button>
                </div>
            )}
        </div>
    );
}

function FlightResultCard({ flights, emptyMessage = "No flights found matching your search." }) {
    const { liveFlights } = useFlights();
    const [expandedKey, setExpandedKey] = useState(null);

    if (!flights || flights.length === 0) {
        return (
            <div className="flight-results" style={{ padding: "28px", textAlign: "center", color: "#94a3b8" }}>
                {emptyMessage}
            </div>
        );
    }

    return (
        <div className="flight-results">
            <div className="flight-row-header">
                <div>Airline</div>
                <div>Ident</div>
                <div>Aircraft</div>
                <div>Status</div>
                <div>Date / Route</div>
                <div>Departure</div>
                <div>Arrival</div>
            </div>
            {flights.map((flight, i) => {
                const key = flight.id ?? `${flight.flightNumber}-${i}`;
                const isExpanded = expandedKey === key;
                const liveMatch =
                    flight.liveFlight ||
                    liveFlights.find(
                        (lf) =>
                            (flight.hexId && lf.id === flight.hexId) ||
                            lf.callsign?.toUpperCase() === flight.flightNumber?.toUpperCase()
                    ) ||
                    null;

                return (
                    <Fragment key={key}>
                        <div
                            className={`flight-row-result clickable ${isExpanded ? "expanded" : ""}`}
                            onClick={() => setExpandedKey(isExpanded ? null : key)}
                        >
                            <div className="finder-airline-cell">
                                <span>{flight.airline || "Unknown"}</span>
                                {liveMatch && <span className="finder-live-badge">● LIVE</span>}
                            </div>
                            <div>{flight.flightNumber || "—"}</div>
                            <div>{flight.aircraft || "—"}</div>
                            <div>{flight.status || "Scheduled"}</div>
                            <div>
                                {flight.origin && flight.destination
                                    ? `${flight.origin} → ${flight.destination}`
                                    : flight.date || "—"}
                            </div>
                            <div>{flight.departure || "—"}</div>
                            <div className="finder-arrival-cell">
                                <span>{flight.arrival || "—"}</span>
                                <span className="finder-expand-caret">{isExpanded ? "▲" : "▼"}</span>
                            </div>
                        </div>
                        {isExpanded && <ExpandedFlightDetails flight={flight} liveMatch={liveMatch} />}
                    </Fragment>
                );
            })}
        </div>
    );
}

export default FlightResultCard;
