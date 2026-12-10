import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import SkylensLogo from "./SkyLensLogo";
import WatchlistModal from "./WatchlistModal";
import SkyAlertBanner from "./SkyAlertBanner";
import { useSkyAlerts } from "../../hooks/useSkyAlerts";
import {
    setBrowserPush,
    setMinElevationDeg,
    setRadiusKm,
    setSkyAlertsEnabled,
} from "../../store/skyAlertsSlice";

function Navbar() {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const watchlist = useSelector((state) => state.watchlist);
    const skyAlerts = useSelector((state) => state.skyAlerts);
    const [isWatchlistOpen, setIsWatchlistOpen] = useState(false);
    const [isAlertsOpen, setIsAlertsOpen] = useState(false);

    const { activeAlert, dismissAlert, triggerTestAlert } = useSkyAlerts();

    const isRadar = location.pathname === "/";
    const isFinder = location.pathname === "/finder";

    const handlePushToggle = async (checked) => {
        if (!checked || typeof Notification === "undefined") {
            dispatch(setBrowserPush(false));
            return;
        }
        const perm =
            Notification.permission === "granted"
                ? "granted"
                : await Notification.requestPermission();
        dispatch(setBrowserPush(perm === "granted"));
    };

    return (
        <>
            <nav className="navbar">
                <div className="nav-container">
                    <div style={{ cursor: "pointer", display: "flex", alignItems: "center" }} onClick={() => navigate("/")}>
                        <SkylensLogo />
                    </div>
                    <div className="nav-buttons">
                        <div className="switch-buttons">
                            <button className={isRadar ? "active" : ""} onClick={() => navigate("/")}>
                                Live Radar
                            </button>
                            <button className={isFinder ? "active" : ""} onClick={() => navigate("/finder")}>
                                Flight Finder
                            </button>
                        </div>

                        <div className="sky-alerts-nav-wrap">
                            <button
                                type="button"
                                className={`sky-alerts-bell-btn ${skyAlerts.enabled ? "enabled" : ""}`}
                                onClick={() => setIsAlertsOpen((prev) => !prev)}
                            >
                                <span>🔔</span>
                                <span className="sky-alerts-btn-label">Alerts</span>
                                {skyAlerts.enabled && <span className="sky-alerts-dot" />}
                            </button>

                            {isAlertsOpen && (
                                <div className="sky-alerts-popover">
                                    <div className="sky-popover-header">
                                        <strong>Overhead Sky Alerts</strong>
                                        <button
                                            type="button"
                                            className="sky-popover-close"
                                            onClick={() => setIsAlertsOpen(false)}
                                        >
                                            ✕
                                        </button>
                                    </div>

                                    <label className="sky-toggle-row">
                                        <span>Enable Alerts</span>
                                        <input
                                            type="checkbox"
                                            checked={skyAlerts.enabled}
                                            onChange={(e) => dispatch(setSkyAlertsEnabled(e.target.checked))}
                                        />
                                    </label>

                                    <div className="sky-slider-row">
                                        <div className="sky-slider-head">
                                            <span>Radius</span>
                                            <span>{skyAlerts.radiusKm} km</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="5"
                                            max="50"
                                            value={skyAlerts.radiusKm}
                                            onChange={(e) => dispatch(setRadiusKm(e.target.value))}
                                        />
                                    </div>

                                    <div className="sky-slider-row">
                                        <div className="sky-slider-head">
                                            <span>Min Elevation</span>
                                            <span>{skyAlerts.minElevationDeg}°</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="5"
                                            max="60"
                                            value={skyAlerts.minElevationDeg}
                                            onChange={(e) => dispatch(setMinElevationDeg(e.target.value))}
                                        />
                                    </div>

                                    <label className="sky-toggle-row">
                                        <span>Browser Notifications</span>
                                        <input
                                            type="checkbox"
                                            checked={skyAlerts.browserPush}
                                            onChange={(e) => handlePushToggle(e.target.checked)}
                                        />
                                    </label>

                                    <div className="sky-popover-footer">
                                        <button type="button" className="sky-test-btn" onClick={triggerTestAlert}>
                                            Test Alert
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={() => setIsWatchlistOpen(true)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '7px',
                                background: watchlist.length > 0 ? 'rgba(255, 193, 7, 0.12)' : 'rgba(255, 255, 255, 0.05)',
                                color: watchlist.length > 0 ? '#ffc107' : '#94a3b8',
                                border: watchlist.length > 0 ? '1px solid rgba(255, 193, 7, 0.35)' : '1px solid #26313d',
                                borderRadius: '7px',
                                padding: '8px 14px',
                                fontSize: '13px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            <span>★</span>
                            <span>Watchlist</span>
                            {watchlist.length > 0 && (
                                <span style={{
                                    background: '#ffc107',
                                    color: '#0b0101',
                                    borderRadius: '10px',
                                    fontSize: '11px',
                                    fontWeight: '700',
                                    padding: '1px 6px',
                                    marginLeft: '2px'
                                }}>
                                    {watchlist.length}
                                </span>
                            )}
                        </button>
                    </div>
                </div>
            </nav>

            <SkyAlertBanner alert={activeAlert} onDismiss={dismissAlert} />
            <WatchlistModal isOpen={isWatchlistOpen} onClose={() => setIsWatchlistOpen(false)} />
        </>
    );
}

export default Navbar;
