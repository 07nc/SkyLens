import { useNavigate } from "react-router-dom";
import { useFlights } from "../../context/FlightContext";
import { formatSkyAlertMessage } from "../../hooks/useSkyAlerts";

export default function SkyAlertBanner({ alert, onDismiss }) {
    const navigate = useNavigate();
    const { setSelectedFlightID } = useFlights();

    if (!alert) return null;

    return (
        <div className="sky-alert-toast" role="status">
            <div className="sky-alert-header">
                <span className="sky-alert-title">Plane Overhead</span>
                <button type="button" className="sky-alert-close" onClick={onDismiss}>
                    ✕
                </button>
            </div>
            <p className="sky-alert-message">{formatSkyAlertMessage(alert)}</p>
            <div className="sky-alert-actions">
                <button
                    type="button"
                    className="sky-alert-btn primary"
                    onClick={() => {
                        if (alert.flightId) setSelectedFlightID(alert.flightId);
                        navigate("/");
                        onDismiss();
                    }}
                >
                    Track on Radar
                </button>
                {alert.flightId && (
                    <button
                        type="button"
                        className="sky-alert-btn secondary"
                        onClick={() => {
                            navigate(`/flight/${alert.flightId}/3d`);
                            onDismiss();
                        }}
                    >
                        Open 3D
                    </button>
                )}
            </div>
        </div>
    );
}
