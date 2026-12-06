import { createContext, useContext, useEffect, useState } from "react";
import { startFlightPolling } from "../services/adsbService";



const FlightContext = createContext(null)



export function FlightProvider({children}){

    const [liveFlights, setLiveFlights] = useState([])
    const [selectedFlightID, setSelectedFlightIDState] = useState(null)
    const [selectedAirport, setSelectedAirportState] = useState(null)

    const setSelectedFlightID = (id) => {
        setSelectedFlightIDState(id)
        if (id) setSelectedAirportState(null)
    }

    const setSelectedAirport = (airport) => {
        setSelectedAirportState(airport)
        if (airport) setSelectedFlightIDState(null)
    }

    useEffect(() => {
        const stopPolling = startFlightPolling(setLiveFlights)

        return stopPolling
    }, [])


    return (
        <FlightContext.Provider value={{ 
            liveFlights, 
            selectedFlightID, 
            setSelectedFlightID,
            selectedAirport,
            setSelectedAirport
        }}>
            {children}
        </FlightContext.Provider>
    )
}



export function useFlights() {
    const context = useContext(FlightContext)

    if (!context) {
        throw new Error("useFlights must be used inside FlightProvider")
    }

    return context
}