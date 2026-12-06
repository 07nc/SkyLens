export default function WindCompass({
    windSpeed,
    windGusts,
    windDirectionDeg = 0,
    windDirectionText = 'N',
    visibilityKm,
    pressure
}) {
    return (
        <div style={{
            backgroundColor: '#1a0505',
            border: '1px solid #26313d',
            borderRadius: '10px',
            padding: '14px',
            marginTop: '12px'
        }}>
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '14px'
            }}>
                {/* Dotted Ring + Rotating Arrow SVG */}
                <div style={{ position: 'relative', width: '88px', height: '88px', flexShrink: 0 }}>
                    <svg width="88" height="88" viewBox="0 0 100 100">
                        <circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="#120202"
                            stroke="#475569"
                            strokeWidth="2"
                            strokeDasharray="3 5"
                            strokeLinecap="round"
                        />

                        <g
                            style={{
                                transform: `rotate(${windDirectionDeg}deg)`,
                                transformOrigin: '50px 50px',
                                transition: 'transform 0.4s ease'
                            }}
                        >
                            <line
                                x1="50"
                                y1="62"
                                x2="50"
                                y2="35"
                                stroke="#ffffff"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                            />
                            <polyline
                                points="41,44 50,34 59,44"
                                fill="none"
                                stroke="#ffffff"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </g>
                    </svg>
                </div>

                {/* Wind & Atmosphere Stats */}
                <div style={{
                    flex: 1,
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '10px',
                    fontSize: '12px'
                }}>
                    <div>
                        <div style={{ color: '#94a3b8', fontSize: '11px' }}>Wind</div>
                        <div style={{ color: '#f1f5f9', fontWeight: '600' }}>
                            {windSpeed != null ? `${windSpeed} km/h` : '--'}
                        </div>
                        <div style={{ color: '#38bdf8', fontSize: '11px' }}>
                            {windDirectionText} ({windDirectionDeg}°)
                        </div>
                    </div>

                    <div>
                        <div style={{ color: '#94a3b8', fontSize: '11px' }}>Gusts</div>
                        <div style={{ color: '#f1f5f9', fontWeight: '600' }}>
                            {windGusts != null ? `${windGusts} km/h` : '--'}
                        </div>
                    </div>

                    <div>
                        <div style={{ color: '#94a3b8', fontSize: '11px' }}>Visibility</div>
                        <div style={{ color: '#f1f5f9', fontWeight: '600' }}>
                            {visibilityKm != null ? `${visibilityKm} km` : '--'}
                        </div>
                    </div>

                    <div>
                        <div style={{ color: '#94a3b8', fontSize: '11px' }}>Pressure</div>
                        <div style={{ color: '#f1f5f9', fontWeight: '600' }}>
                            {pressure != null ? `${pressure} hPa` : '--'}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
