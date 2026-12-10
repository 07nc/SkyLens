import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    BASE_LAYERS,
    WEATHER_OVERLAYS,
    setBaseLayer,
    toggleOverlay,
    setOverlayOpacity,
} from "../../store/mapLayersSlice";

export default function MapLayersControl() {
    const dispatch = useDispatch();
    const { baseLayer, overlays, opacity } = useSelector((state) => state.mapLayers);
    const [open, setOpen] = useState(false);

    const hasOwmKey = Boolean(import.meta.env.VITE_OWM_API_KEY?.trim());
    const activeOverlays = WEATHER_OVERLAYS.filter(
        (l) => overlays[l.id] && (!l.requiresKey || hasOwmKey)
    );

    return (
        <div className="map-layers-control">
            {open && (
                <div className="layers-popover">
                    <div className="layers-section">
                        <div className="layers-section-title">Base Map</div>
                        <div className="base-layer-grid">
                            {BASE_LAYERS.map((layer) => (
                                <button
                                    key={layer.id}
                                    type="button"
                                    className={`layer-chip ${baseLayer === layer.id ? "active" : ""}`}
                                    onClick={() => dispatch(setBaseLayer(layer.id))}
                                >
                                    {layer.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="layers-section">
                        <div className="layers-section-title">Weather Overlays</div>
                        <div className="weather-overlay-list">
                            {WEATHER_OVERLAYS.map((layer) => {
                                const disabled = layer.requiresKey && !hasOwmKey;
                                return (
                                    <label
                                        key={layer.id}
                                        className={`weather-overlay-item ${disabled ? "disabled" : ""}`}
                                    >
                                        <span className="weather-overlay-left">
                                            <input
                                                type="checkbox"
                                                checked={!disabled && Boolean(overlays[layer.id])}
                                                disabled={disabled}
                                                onChange={() => dispatch(toggleOverlay(layer.id))}
                                            />
                                            <span>{layer.label}</span>
                                        </span>
                                        {disabled && (
                                            <span className="layer-key-note">Requires VITE_OWM_API_KEY</span>
                                        )}
                                    </label>
                                );
                            })}
                        </div>
                    </div>

                    <div className="layers-section">
                        <div className="layers-opacity-head">
                            <span className="layers-section-title">Opacity</span>
                            <span className="layers-opacity-val">{Math.round(opacity * 100)}%</span>
                        </div>
                        <input
                            type="range"
                            min="0.1"
                            max="1"
                            step="0.05"
                            value={opacity}
                            onChange={(e) => dispatch(setOverlayOpacity(e.target.value))}
                            className="layers-opacity-slider"
                        />
                    </div>

                    {activeOverlays.length > 0 && (
                        <div className="layers-section">
                            <div className="layers-section-title">Legend</div>
                            {activeOverlays.map((layer) => (
                                <div key={layer.id} className="layers-legend-item">
                                    <div className="layers-legend-head">
                                        <span>{layer.label}</span>
                                        <span>{layer.legend}</span>
                                    </div>
                                    <div className="layers-legend-bar" style={{ background: layer.gradient }} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
            
            <button
                type="button"
                className={`layers-toggle-btn ${open ? "active" : ""}`}
                onClick={() => setOpen((prev) => !prev)}
            >
                <span>🗺️</span>
                <span>Layers</span>
                {activeOverlays.length > 0 && (
                    <span className="layers-active-count">{activeOverlays.length}</span>
                )}
            </button>
        </div>
    );
}
