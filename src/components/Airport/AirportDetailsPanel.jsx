import { useEffect, useState } from 'react';
import { useFlights } from '../../context/FlightContext';
import { fetchDetailedAirportWeather } from '../../services/weatherService';
import WindCompass from './WindCompass';

function formatLiveAirportTime(timezone, timezoneAbbr) {
    if (!timezone) return '';
    try {
        const timeText = new Intl.DateTimeFormat('en-GB', {
            timeZone: timezone,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        }).format(new Date());
        return timezoneAbbr ? `${timeText} ${timezoneAbbr}` : timeText;
    } catch {
        return '';
    }
}

export default function AirportDetailsPanel() {
    const { selectedAirport, setSelectedAirport } = useFlights();
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(false);
    const [liveTime, setLiveTime] = useState('');

    useEffect(() => {
        if (!selectedAirport) return;

        let cancelled = false;

        Promise.resolve().then(() => {
            if (cancelled) return;
            setLoading(true);
            setWeather(null);
            setLiveTime('');
        });

        fetchDetailedAirportWeather(selectedAirport)
            .then((data) => {
                if (cancelled) return;
                setWeather(data);
                setLoading(false);
                if (data?.timezone) {
                    setLiveTime(formatLiveAirportTime(data.timezone, data.timezoneAbbr));
                } else if (data?.localTime) {
                    setLiveTime(data.localTime);
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    console.error('Airport weather load failed:', err);
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [selectedAirport]);

    useEffect(() => {
        if (!weather?.timezone) return;

        const timer = setInterval(() => {
            setLiveTime(formatLiveAirportTime(weather.timezone, weather.timezoneAbbr));
        }, 1000);

        return () => clearInterval(timer);
    }, [weather?.timezone, weather?.timezoneAbbr]);

    if (!selectedAirport) {
        return null;
    }

    const isInternational = selectedAirport.type === 'international';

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
            padding: '22px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto'
        }}>
            {/* Top Bar: Badges + Close */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    {selectedAirport.iata && (
                        <span style={{
                            backgroundColor: '#3b0a14',
                            border: '1px solid #e11d48',
                            color: '#ff4d73',
                            fontSize: '12px',
                            fontWeight: '700',
                            padding: '3px 8px',
                            borderRadius: '6px'
                        }}>
                            {selectedAirport.iata}
                        </span>
                    )}
                    {selectedAirport.icao && (
                        <span style={{
                            backgroundColor: '#1e293b',
                            border: '1px solid #334155',
                            color: '#cbd5e1',
                            fontSize: '12px',
                            fontWeight: '600',
                            padding: '3px 8px',
                            borderRadius: '6px'
                        }}>
                            {selectedAirport.icao}
                        </span>
                    )}
                    {selectedAirport.type && (
                        <span style={{
                            backgroundColor: isInternational ? '#0c2d48' : '#1e293b',
                            color: isInternational ? '#38bdf8' : '#94a3b8',
                            fontSize: '11px',
                            fontWeight: '600',
                            textTransform: 'capitalize',
                            padding: '3px 8px',
                            borderRadius: '999px'
                        }}>
                            {selectedAirport.type}
                        </span>
                    )}
                </div>

                <button
                    onClick={() => setSelectedAirport(null)}
                    aria-label="Close airport panel"
                    style={{
                        background: 'none',
                        border: 'none',
                        color: '#94a3b8',
                        fontSize: '20px',
                        cursor: 'pointer',
                        lineHeight: 1,
                        padding: '2px 6px'
                    }}
                >
                    ×
                </button>
            </div>

            {/* Airport Name, City, Coordinates & Local Time */}
            <h2 style={{ fontSize: '18px', margin: '0 0 4px 0', color: '#f1f5f9', lineHeight: 1.3 }}>
                {selectedAirport.name}
            </h2>
            <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>
                {selectedAirport.city}
            </div>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '12px',
                color: '#cbd5e1',
                paddingBottom: '14px',
                borderBottom: '1px solid #26313d'
            }}>
                <span>
                    {selectedAirport.lat.toFixed(3)}°, {selectedAirport.lon.toFixed(3)}°
                </span>
                <span style={{ color: '#38bdf8', fontWeight: '600' }}>
                    {liveTime || (loading ? 'Loading...' : '--:--')}
                </span>
            </div>

            {/* Weather Section */}
            <div style={{ marginTop: '14px' }}>
                <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Current Weather
                </div>

                {loading && (
                    <div style={{ fontSize: '13px', color: '#94a3b8', padding: '12px 0' }}>
                        Loading airport weather...
                    </div>
                )}

                {!loading && !weather && (
                    <div style={{ fontSize: '13px', color: '#94a3b8', padding: '12px 0' }}>
                        Weather data unavailable right now.
                    </div>
                )}

                {!loading && weather && (
                    <>
                        <div style={{
                            backgroundColor: '#1a0505',
                            border: '1px solid #26313d',
                            borderRadius: '10px',
                            padding: '12px 14px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ fontSize: '26px' }}>{weather.weatherIcon}</span>
                                <div>
                                    <div style={{ fontSize: '20px', fontWeight: '700', color: '#f1f5f9' }}>
                                        {weather.temperature}°C
                                    </div>
                                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                                        {weather.weatherText}
                                    </div>
                                </div>
                            </div>

                            <div style={{ textAlign: 'right', fontSize: '12px', color: '#cbd5e1' }}>
                                <div>Humidity: <strong>{weather.humidity}%</strong></div>
                                <div style={{ marginTop: '3px' }}>Clouds: <strong>{weather.cloudCover}%</strong></div>
                            </div>
                        </div>

                        <WindCompass
                            windSpeed={weather.windSpeed}
                            windGusts={weather.windGusts}
                            windDirectionDeg={weather.windDirectionDeg}
                            windDirectionText={weather.windDirectionText}
                            visibilityKm={weather.visibilityKm}
                            pressure={weather.pressure}
                        />
                    </>
                )}
            </div>
        </div>
    );
}
