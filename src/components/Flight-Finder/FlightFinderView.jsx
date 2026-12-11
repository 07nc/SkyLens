import { useState } from "react";
import FlightFinderForm from "./FlightFinderForm";
import FlightResultCard from "./FlightResultCard";
import { useFlights } from "../../context/FlightContext";
import flightsData from "../../data/flights.json";

function parseTimeMinutes(time) {
    const match = time?.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
    if (!match) return 0;

    let hours = Number(match[1]);
    const period = match[3]?.toUpperCase();
    if (period === "PM" && hours < 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;
    return hours * 60 + Number(match[2]);
}

function FlightFinderView() {
    const { liveFlights } = useFlights();
    const [routeResults, setRouteResults] = useState([]);
    const [searchedRoute, setSearchedRoute] = useState(false);

    const handleRouteSearch = ({ origin, destination, date, airline, status, sortBy }) => {
        const results = flightsData
            .filter(
                (flight) =>
                    (!origin || flight.origin.toUpperCase() === origin.toUpperCase()) &&
                    (!destination || flight.destination.toUpperCase() === destination.toUpperCase()) &&
                    (!date || flight.date === date) &&
                    (!airline || flight.airline === airline) &&
                    (!status || flight.status === status)
            )
            .sort((a, b) => {
                if (sortBy === "airline") return a.airline.localeCompare(b.airline);
                if (sortBy === "status") return a.status.localeCompare(b.status);
                return parseTimeMinutes(a.departure) - parseTimeMinutes(b.departure);
            })
            .map((flight) => {
                const liveFlight = liveFlights.find(
                    (candidate) => candidate.callsign?.toUpperCase() === flight.flightNumber.toUpperCase()
                );
                return liveFlight ? { ...flight, liveFlight } : flight;
            });

        setRouteResults(results);
        setSearchedRoute(true);
    };

    return (
        <div className="flight-finder-view">
            <FlightFinderForm onSearch={handleRouteSearch} />
            {searchedRoute && <FlightResultCard flights={routeResults} />}
        </div>
    );
}

export default FlightFinderView;
