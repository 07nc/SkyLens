import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useFlights } from '../../context/FlightContext';
import { useFlightDetails } from '../../hooks/useFlightDetails';
import { useDispatch, useSelector } from 'react-redux';
import { toggleWatchlist } from '../../store/watchlistSlice';
import AircraftPhotoCard from './AircraftPhotoCard';
import LightboxModal from './LightboxModal';
import RouteWeatherCards from './RouteWeatherCards';

export default function FlightSidePanel() {
    const { selectedFlightID, setSelectedFlightID, liveFlights } = useFlights();
    const [showModal, setShowModal] = useState(false);

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const watchlist = useSelector(state => state.watchlist);
    const selectedFlight = liveFlights.find(f => f.id === selectedFlightID);
    const showAircraftPhoto = location.state?.hideAircraftPhotoFor !== selectedFlightID;
    const { details, loading, photo } = useFlightDetails(selectedFlight, showAircraftPhoto);
    const isBookmarked = watchlist.some(
        f => f.id === selectedFlightID || (selectedFlight?.callsign && f.callsign === selectedFlight.callsign)
    );

    useEffect(() => {
        setShowModal(false);
    }, [selectedFlightID]);

    if (!selectedFlightID) {
        return null;
    }

    return (
        <div style={{
            position: 'absolute',
            top: '80px',
            right: '20px',
            width: '350px',
            maxHeight: 'calc(100% - 100px)',
            backgroundColor: '#120202',
            border: '1px solid #26313d',
            color: '#f1f5f9',
            zIndex: 999,
            boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
            borderRadius: '12px',
            padding: '24px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h2 style={{ fontSize: '20px', margin: 0, color: '#f1f5f9' }}>Flight Details</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                        onClick={() => {
                            if (selectedFlight) {
                                dispatch(toggleWatchlist({
                                    id: selectedFlight.id,
                                    callsign: selectedFlight.callsign,
                                    airline: details?.airline,
                                    model: details?.model,
                                    route: details?.route
                                }));
                            }
                        }}
                        title={isBookmarked ? "Remove from Watchlist" : "Add to Watchlist"}
                        style={{
                            background: isBookmarked ? 'rgba(255, 193, 7, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                            color: isBookmarked ? '#ffc107' : '#94a3b8',
                            border: isBookmarked ? '1px solid rgba(255, 193, 7, 0.4)' : '1px solid #26313d',
                            borderRadius: '6px',
                            fontSize: '13px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            padding: '4px 10px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        <span>{isBookmarked ? '★' : '☆'}</span>
                        <span>{isBookmarked ? 'Saved' : 'Watch'}</span>
                    </button>
                    <button
                        onClick={() => setSelectedFlightID(null)}
                        style={{
                            background: 'transparent',
                            color: '#94a3b8',
                            border: 'none',
                            fontSize: '18px',
                            cursor: 'pointer',
                            padding: '4px'
                        }}
                    >
                        ✕
                    </button>
                </div>
            </div>

            {selectedFlight && (
                <button
                    onClick={() => navigate(`/flight/${selectedFlight.id}/3d`)}
                    style={{
                        width: '100%',
                        marginBottom: '16px',
                        padding: '10px 14px',
                        background: 'linear-gradient(135deg, #FF2A55 0%, #c81038 100%)',
                        color: '#ffffff',
                        border: '1px solid rgba(255, 110, 140, 0.45)',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: '700',
                        letterSpacing: '0.3px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        boxShadow: '0 4px 14px rgba(255, 42, 85, 0.35)',
                    }}
                >
                    <span>✈</span>
                    <span>Open 3D View</span>
                </button>
            )}

            {loading ? (
                <p style={{ color: '#94a3b8' }}>Loading flight data...</p>
            ) : details ? (
                <div>
                    {showAircraftPhoto && (
                        <div style={{ marginBottom: '16px' }}>
                            <AircraftPhotoCard
                                photoData={photo}
                                onClickPhoto={() => setShowModal(true)}
                            />
                        </div>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <div>
                            <span style={{ color: '#94a3b8', fontSize: '13px' }}>Airline</span>
                            <div style={{ color: '#FF2A55', fontWeight: '500' }}>{details.airline}</div>
                        </div>
                        <div>
                            <span style={{ color: '#94a3b8', fontSize: '13px' }}>Registration</span>
                            <div>{details.registration}</div>
                        </div>
                        <div>
                            <span style={{ color: '#94a3b8', fontSize: '13px' }}>Aircraft</span>
                            <div>{details.manufacturer} {details.model}</div>
                        </div>
                        <div>
                            <span style={{ color: '#94a3b8', fontSize: '13px' }}>ICAO Type</span>
                            <div>{details.icaoTypeCode}</div>
                        </div>
                    </div>

                    <div style={{ marginTop: '20px' }}>
                        <RouteWeatherCards route={details.route} />
                    </div>
                </div>
            ) : (
                <p style={{ color: '#94a3b8' }}>No detailed information available.</p>
            )}

            {selectedFlight && (
                <div style={{ marginTop: '24px', borderTop: '1px solid #26313d', paddingTop: '20px' }}>
                    <h3 style={{ fontSize: '16px', color: '#f1f5f9', marginBottom: '12px' }}>Live Telemetry</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                            <span style={{ color: '#94a3b8', fontSize: '13px' }}>Callsign</span>
                            <div>{selectedFlight.callsign}</div>
                        </div>
                        <div>
                            <span style={{ color: '#94a3b8', fontSize: '13px' }}>Altitude</span>
                            <div>{selectedFlight.altitude ? `${Math.round(selectedFlight.altitude)} m` : 'N/A'}</div>
                        </div>
                        <div>
                            <span style={{ color: '#94a3b8', fontSize: '13px' }}>Speed</span>
                            <div>{selectedFlight.speed ? `${Math.round(selectedFlight.speed)} m/s` : 'N/A'}</div>
                        </div>
                        <div>
                            <span style={{ color: '#94a3b8', fontSize: '13px' }}>Heading</span>
                            <div>{selectedFlight.heading ? `${Math.round(selectedFlight.heading)}°` : 'N/A'}</div>
                        </div>
                    </div>
                </div>
            )}

            {showAircraftPhoto && (
                <LightboxModal
                    isOpen={showModal}
                    photoData={photo}
                    onClose={() => setShowModal(false)}
                />
            )}
        </div>
    );
}
