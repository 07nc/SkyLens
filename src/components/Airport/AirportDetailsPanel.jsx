import { useEffect, useState } from 'react';
import { useFlights } from '../../context/FlightContext';
import { fetchDetailedAirportWeather } from '../../services/weatherService';
import WindCompass from './WindCompass';
import AirportTrafficBoard from './AirportTrafficBoard';

export default function AirportDetailsPanel() {
    const { selectedAirport, setSelectedAirport } = useFlights();
    const [weather, setWeather] = useState(null);

    useEffect(() => {
        if (!selectedAirport) return;

        async function loadWeather() {
            const data = await fetchDetailedAirportWeather(selectedAirport);
            setWeather(data);
        }

        loadWeather();
    }, [selectedAirport]);

    if (!selectedAirport) return null;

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
            overflowY: 'auto'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    {selectedAirport.iata && (
                        <span style={{ backgroundColor: '#3b0a14', border: '1px solid #e11d48', color: '#ff4d73', fontSize: '12px', fontWeight: '700', padding: '3px 8px', borderRadius: '6px' }}>
                            {selectedAirport.iata}
                        </span>
                    )}
                    {selectedAirport.icao && (
                        <span style={{ backgroundColor: '#1e293b', border: '1px solid #334155', color: '#cbd5e1', fontSize: '12px', fontWeight: '600', padding: '3px 8px', borderRadius: '6px' }}>
                            {selectedAirport.icao}
                        </span>
                    )}
                    {selectedAirport.type && (
                        <span style={{ backgroundColor: '#1e293b', color: '#38bdf8', fontSize: '11px', fontWeight: '600', textTransform: 'capitalize', padding: '3px 8px', borderRadius: '999px' }}>
                            {selectedAirport.type}
                        </span>
                    )}
                </div>

                <button
                    onClick={() => setSelectedAirport(null)}
                    style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '20px', cursor: 'pointer' }}
                >
                    ×
                </button>
            </div>

            <h2 style={{ fontSize: '18px', margin: '0 0 4px 0' }}>{selectedAirport.name}</h2>
            <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>{selectedAirport.city}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#cbd5e1', paddingBottom: '14px', borderBottom: '1px solid #26313d' }}>
                <span>{selectedAirport.lat.toFixed(3)}°, {selectedAirport.lon.toFixed(3)}°</span>
                <span style={{ color: '#38bdf8', fontWeight: '600' }}>
                    {weather?.localTime || '--:--'}
                </span>
            </div>

            <div style={{ marginTop: '14px' }}>
                <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600', marginBottom: '8px' }}>
                    CURRENT WEATHER
                </div>

                {!weather && <div style={{ fontSize: '13px', color: '#94a3b8' }}>Loading airport weather...</div>}

                {weather && (
                    <>
                        <div style={{ backgroundColor: '#1a0505', border: '1px solid #26313d', borderRadius: '10px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ fontSize: '26px' }}>{weather.weatherIcon}</span>
                                <div>
                                    <div style={{ fontSize: '20px', fontWeight: '700' }}>{weather.temperature}°C</div>
                                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>{weather.weatherText}</div>
                                </div>
                            </div>
                            <div style={{ textAlign: 'right', fontSize: '12px', color: '#cbd5e1' }}>
                                <div>Humidity: <strong>{weather.humidity}%</strong></div>
                                <div>Clouds: <strong>{weather.cloudCover}%</strong></div>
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

            <AirportTrafficBoard airport={selectedAirport} />
        </div>
    );
}
