import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useFlights } from "../context/FlightContext";
import { bearingDeg, compassDirection, elevationAngleDeg, haversineKm } from "../utils/geo";

const COOLDOWN_MS = 15 * 60 * 1000;

export function formatSkyAlertMessage(alert) {
    const type = alert.aircraftType ? ` (${alert.aircraftType})` : "";
    const alt = alert.altitudeFt ? ` · ${alert.altitudeFt.toLocaleString()} ft` : "";
    return `✈ ${alert.callsign}${type} visible! Look ${alert.direction} · ${Math.round(alert.elevationDeg)}° up · ${alert.distanceKm.toFixed(1)} km away${alt}`;
}

function sendNotification(alert, enabled) {
    if (!enabled || typeof Notification === "undefined" || Notification.permission !== "granted") {
        return;
    }
    new Notification(`SkyLens: ${alert.callsign}`, {
        body: formatSkyAlertMessage(alert),
    });
}

export function useSkyAlerts() {
    const { liveFlights, userLocation } = useFlights();
    const skyAlerts = useSelector((state) => state.skyAlerts);
    const [activeAlert, setActiveAlert] = useState(null);
    const cooldownRef = useRef(new Map());

    useEffect(() => {
        if (!skyAlerts.enabled || !userLocation || liveFlights.length === 0) return;

        function checkOverhead() {
            const now = Date.now();
            let best = null;

            for (const flight of liveFlights) {
                if (flight.onGround || !flight.altitude || flight.altitude <= 150) continue;

                const lastSeen = cooldownRef.current.get(flight.id);
                if (lastSeen && now - lastSeen < COOLDOWN_MS) continue;

                const dist = haversineKm(userLocation, flight);
                if (dist == null || dist > skyAlerts.radiusKm) continue;

                const angle = elevationAngleDeg(flight.altitude, dist);
                if (angle == null || angle < skyAlerts.minElevationDeg) continue;

                if (!best || angle > best.elevationDeg) {
                    best = {
                        flightId: flight.id,
                        callsign: flight.callsign || "Unknown",
                        aircraftType: flight.aircraftType,
                        distanceKm: dist,
                        elevationDeg: angle,
                        direction: compassDirection(bearingDeg(userLocation, flight)),
                        altitudeFt: Math.round(flight.altitude * 3.28084),
                    };
                }
            }

            if (best) {
                cooldownRef.current.set(best.flightId, now);
                setActiveAlert(best);
                sendNotification(best, skyAlerts.browserPush);
            }
        }

        checkOverhead();
    }, [
        liveFlights,
        userLocation,
        skyAlerts.enabled,
        skyAlerts.radiusKm,
        skyAlerts.minElevationDeg,
        skyAlerts.browserPush,
    ]);

    const triggerTestAlert = () => {
        const sample = liveFlights.find((f) => !f.onGround && f.altitude > 150);
        const testAlert = {
            flightId: sample?.id || null,
            callsign: sample?.callsign || "IGO623",
            aircraftType: sample?.aircraftType || "A20N",
            distanceKm: 8.4,
            elevationDeg: 38,
            direction: "NE",
            altitudeFt: sample ? Math.round(sample.altitude * 3.28084) : 24000,
        };
        setActiveAlert(testAlert);
        sendNotification(testAlert, skyAlerts.browserPush);
    };

    return {
        activeAlert,
        dismissAlert: () => setActiveAlert(null),
        triggerTestAlert,
    };
}
