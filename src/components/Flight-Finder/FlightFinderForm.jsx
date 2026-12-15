import { useEffect, useState } from "react";
import airportsData from "../../data/airports.json";
import flightsData from "../../data/flights.json";

const RECENT_KEY = "recentSearches";
const AIRLINES = [...new Set(flightsData.map((f) => f.airline))].sort();
const STATUSES = [...new Set(flightsData.map((f) => f.status))].sort();

function filterAirports(query) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return airportsData
        .filter(
            (a) =>
                a.iata?.toLowerCase().includes(q) ||
                a.icao?.toLowerCase().includes(q) ||
                a.city?.toLowerCase().includes(q) ||
                a.name?.toLowerCase().includes(q)
        )
        .slice(0, 6);
}

function resolveAirportCode(value) {
    const clean = value.trim();
    if (!clean) return "";
    const upper = clean.toUpperCase();
    const lower = clean.toLowerCase();
    const match = airportsData.find(
        (a) =>
            a.iata?.toUpperCase() === upper ||
            a.icao?.toUpperCase() === upper ||
            a.city?.toLowerCase() === lower ||
            a.name?.toLowerCase() === lower
    );
    if (match) return match.iata || match.icao;
    return /^[A-Z]{3,4}$/.test(upper) ? upper : null;
}

function AirportInput({ id, label, placeholder, value, isOpen, onOpen, onClose, onChange, onSelect }) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const timeoutId = setTimeout(() => setDebouncedValue(value), 200);
        return () => clearTimeout(timeoutId);
    }, [value]);

    const matches = isOpen ? filterAirports(debouncedValue) : [];

    return (
        <div className="form-inp autocomplete-field">
            <label htmlFor={id}>{label}</label>
            <input
                id={id}
                type="text"
                placeholder={placeholder}
                value={value}
                autoComplete="off"
                onFocus={onOpen}
                onBlur={() => setTimeout(onClose, 150)}
                onChange={(e) => onChange(e.target.value)}
            />
            {matches.length > 0 && (
                <ul className="finder-autocomplete-list">
                    {matches.map((a) => (
                        <li key={a.icao} onMouseDown={() => onSelect(a.iata || a.icao)}>
                            <span className="finder-ac-code">{a.iata || a.icao}</span>
                            <span className="finder-ac-name">{a.city} — {a.name}</span>
                            <span className="finder-ac-icao">{a.icao}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

function FlightFinderForm({ onSearch }) {
    const [origin, setOrigin] = useState("");
    const [destination, setDestination] = useState("");
    const [date, setDate] = useState("");
    const [airline, setAirline] = useState("");
    const [status, setStatus] = useState("");
    const [sortBy, setSortBy] = useState("departure");
    const [openDropdown, setOpenDropdown] = useState(null);
    const [error, setError] = useState("");
    const [recent, setRecent] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]").slice(0, 5);
        } catch {
            return [];
        }
    });

    const handleSwap = () => {
        setOrigin(destination);
        setDestination(origin);
        setOpenDropdown(null);
        setError("");
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setOpenDropdown(null);

        if (!origin.trim() && !destination.trim()) {
            setError("Please enter an origin or destination.");
            return;
        }

        const originCode = resolveAirportCode(origin);
        if (originCode === null) {
            setError("Enter a valid 3-letter IATA or 4-letter ICAO origin code.");
            return;
        }

        const destCode = resolveAirportCode(destination);
        if (destCode === null) {
            setError("Enter a valid 3-letter IATA or 4-letter ICAO destination code.");
            return;
        }

        if (originCode && destCode && originCode === destCode) {
            setError("Origin and destination cannot be the same.");
            return;
        }

        setError("");
        const query = { origin: originCode, destination: destCode, date, airline, status, sortBy };
        const updatedRecent = [
            query,
            ...recent.filter(
                (r) => !(r.origin === query.origin && r.destination === query.destination && r.date === query.date)
            ),
        ].slice(0, 5);

        setRecent(updatedRecent);
        localStorage.setItem(RECENT_KEY, JSON.stringify(updatedRecent));
        onSearch?.(query);
    };

    const applyRecent = (item) => {
        setOrigin(item.origin || "");
        setDestination(item.destination || "");
        setDate(item.date || "");
        setAirline(item.airline || "");
        setStatus(item.status || "");
        setSortBy(item.sortBy || "departure");
        setError("");
        onSearch?.(item);
    };

    return (
        <form className="flight-finder-form" onSubmit={handleSubmit} noValidate>
            <h2>Find a Flight</h2>

            <div className="form-fields-smart">
                <AirportInput
                    id="origin"
                    label="Origin"
                    placeholder="e.g. DEL, VIDP, New Delhi"
                    value={origin}
                    isOpen={openDropdown === "origin"}
                    onOpen={() => setOpenDropdown("origin")}
                    onClose={() => setOpenDropdown(null)}
                    onChange={(val) => {
                        setOrigin(val);
                        setOpenDropdown("origin");
                        setError("");
                    }}
                    onSelect={(code) => {
                        setOrigin(code);
                        setOpenDropdown(null);
                    }}
                />

                <button
                    type="button"
                    className="swap-button"
                    aria-label="Swap origin and destination"
                    onClick={handleSwap}
                >
                    ⇄
                </button>

                <AirportInput
                    id="destination"
                    label="Destination"
                    placeholder="e.g. BOM, VABB, Mumbai"
                    value={destination}
                    isOpen={openDropdown === "destination"}
                    onOpen={() => setOpenDropdown("destination")}
                    onClose={() => setOpenDropdown(null)}
                    onChange={(val) => {
                        setDestination(val);
                        setOpenDropdown("destination");
                        setError("");
                    }}
                    onSelect={(code) => {
                        setDestination(code);
                        setOpenDropdown(null);
                    }}
                />

                <div className="form-inp">
                    <label htmlFor="date">Date</label>
                    <input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
            </div>

            <div className="form-filters-row">
                <div className="form-inp">
                    <label htmlFor="airline-filter">Airline</label>
                    <select id="airline-filter" value={airline} onChange={(e) => setAirline(e.target.value)}>
                        <option value="">All Airlines</option>
                        {AIRLINES.map((name) => (
                            <option key={name} value={name}>{name}</option>
                        ))}
                    </select>
                </div>

                <div className="form-inp">
                    <label htmlFor="status-filter">Status</label>
                    <select id="status-filter" value={status} onChange={(e) => setStatus(e.target.value)}>
                        <option value="">All Statuses</option>
                        {STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                        ))}
                    </select>
                </div>

                <div className="form-inp">
                    <label htmlFor="sort-by">Sort By</label>
                    <select id="sort-by" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                        <option value="departure">Departure Time</option>
                        <option value="airline">Airline</option>
                        <option value="status">Status</option>
                    </select>
                </div>

                <button type="submit" className="search-button">Search Flight</button>
            </div>

            {error && <div className="finder-validation-error" role="alert">{error}</div>}

            {recent.length > 0 && (
                <div className="recent-searches-bar">
                    <span className="recent-label">Recent:</span>
                    <div className="recent-pills">
                        {recent.map((item, i) => (
                            <button key={i} type="button" className="recent-pill" onClick={() => applyRecent(item)}>
                                {item.origin || "ANY"} → {item.destination || "ANY"}
                                {item.date ? ` · ${item.date}` : ""}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </form>
    );
}

export default FlightFinderForm;
