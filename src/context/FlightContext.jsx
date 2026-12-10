import { createContext, useContext, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { startFlightPolling } from "../services/adsbService";

const FlightContext = createContext(null);


export function FlightProvider({ children }) {
    const [liveFlights, setLiveFlights] = useState([]);
    const [selectedFlightID, setSelectedFlightIDState] = useState(null);
    const [selectedAirport, setSelectedAirportState] = useState(null);
    const [flightTrails, setFlightTrails] = useState({});
    const [userLocation, setUserLocation] = useState(null);
    const watchlist = useSelector((state) => state.watchlist);

    const setSelectedFlightID = (id) => {
        setSelectedFlightIDState(id);
        if (id) setSelectedAirportState(null);
    };

    const setSelectedAirport = (airport) => {
        setSelectedAirportState(airport);
        if (airport) setSelectedFlightIDState(null);
    };

    useEffect(() => {
        const stopPolling = startFlightPolling(setLiveFlights);
        return stopPolling;
    }, []);

    useEffect(() => {
        if (!navigator?.geolocation) return;
        const watchId = navigator.geolocation.watchPosition(
            (location) => setUserLocation([location.coords.latitude, location.coords.longitude]),
            (error) => console.warn("Location access denied:", error.message),
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
        return () => navigator.geolocation.clearWatch(watchId);
    }, []);

    useEffect(() => {
        const watchedIds = new Set(watchlist.map((f) => f.id));

        setFlightTrails((prev) => {
            const next = {};
            for (const flight of liveFlights) {
                if (!watchedIds.has(flight.id)) continue;
                const prevPoints = prev[flight.id] || [];
                const last = prevPoints[prevPoints.length - 1];
                const moved = !last || last[0] !== flight.latitude || last[1] !== flight.longitude;
                next[flight.id] = moved
                    ? [...prevPoints, [flight.latitude, flight.longitude]]
                    : prevPoints;
            }
            return next;
        });
    }, [liveFlights, watchlist]);

    return (
        <FlightContext.Provider
            value={{
                liveFlights,
                selectedFlightID,
                setSelectedFlightID,
                selectedAirport,
                setSelectedAirport,
                flightTrails,
                userLocation,
            }}
        >

            {children}
        </FlightContext.Provider>
    );
}

export function useFlights() {
    const context = useContext(FlightContext);

    if (!context) {
        throw new Error("useFlights must be used inside FlightProvider");
    }

    return context;
}
