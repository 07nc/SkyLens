import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useFlights } from '../../context/FlightContext';
import '../../index.css';

const userLocationIcon = L.divIcon({
    html: `<div class="userLocationContainer"><div class="userLocationDot"></div></div>`,
    className: '',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
});

export default function UserLocationMarker() {
    const { userLocation } = useFlights();

    if (!userLocation) return null;

    return (
        <Marker position={userLocation} icon={userLocationIcon}>
            <Popup>You are here</Popup>
        </Marker>
    );
}
