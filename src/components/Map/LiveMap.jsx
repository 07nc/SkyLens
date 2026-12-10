import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, useMapEvents } from 'react-leaflet';
import { useSelector } from 'react-redux';
import AirplaneMarker from './AirplaneMarker';
import UserLocationMarker from './UserLocationMarker';
import MapFilterBar from '../UI/MapFilterBar';
import MapLayersControl from './MapLayersControl';
import { BASE_LAYERS, WEATHER_OVERLAYS } from '../../store/mapLayersSlice';
import { useFlights } from '../../context/FlightContext';
import airportsData from '../../data/airports.json';
import AirportMarker from './AirportMarker';
import RadarFlightStats from './RadarFlightStats';
import UserLocationButton from './UserLocationButton';
import FlightTrail from './FlightTrail';

const INDIA_BOUNDS = [
  [5.0, 65.0],
  [38.5, 100.0],
];

function ZoomTracker({ onZoomChange }) {
  useMapEvents({
    zoomend: (e) => {
      onZoomChange(e.target.getZoom());
    }
  });
  return null;
}

export default function LiveMap() {
  const {
    liveFlights,
    selectedFlightID,
    setSelectedFlightID,
    selectedAirport,
    setSelectedAirport,
    userLocation,
  } = useFlights();

  const { baseLayer, overlays, opacity } = useSelector((state) => state.mapLayers);
  const [filterAirlineIcao, setFilterAirlineIcao] = useState(null);
  const [currentZoom, setCurrentZoom] = useState(5);
  const [rainTileUrl, setRainTileUrl] = useState(null);

  const owmKey = import.meta.env.VITE_OWM_API_KEY?.trim() || '';
  const activeBase = BASE_LAYERS.find((layer) => layer.id === baseLayer) ?? BASE_LAYERS[0];

  useEffect(() => {
    if (!overlays.rain) return;
    let cancelled = false;

    fetch('https://api.rainviewer.com/public/weather-maps.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.host) return;
        const frames = data.radar?.past || [];
        const latest = frames[frames.length - 1];
        if (latest?.path) {
          setRainTileUrl(`${data.host}${latest.path}/256/{z}/{x}/{y}/2/1_1.png`);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [overlays.rain]);

  const filteredFlights = liveFlights.filter((flight) => {
    const matchesAirline = filterAirlineIcao
      ? flight.callsign?.toUpperCase().startsWith(filterAirlineIcao.toUpperCase())
      : true;

    if (!matchesAirline) return false;
    if (flight.id === selectedFlightID) return true;
    if (flight.onGround) return currentZoom >= 8;

    const alt = flight.altitude;
    if (alt === null || alt === undefined) return currentZoom >= 6;
    if (currentZoom <= 5) return alt >= 8000;
    if (currentZoom === 6) return alt >= 5000;
    if (currentZoom === 7) return alt >= 2500;
    return true;
  });

  const visibleAirports = airportsData.filter((airport) =>
    currentZoom <= 6 ? airport.type === 'international' : true
  );

  return (
    <div style={{ position: 'relative', height: '100%', width: '100%' }}>
      <MapFilterBar
        selectedAirlineIcao={filterAirlineIcao}
        onAirlineSelect={setFilterAirlineIcao}
      />
      <MapLayersControl />
      <MapContainer
        center={[22.5, 82.5]}
        zoom={5}
        minZoom={5}
        scrollWheelZoom={true}
        zoomSnap={1}
        zoomDelta={1}
        touchZoom={true}
        maxBoundsViscosity={0.7}
        style={{ height: '100%', width: '100%', zIndex: 0 }}
        maxBounds={INDIA_BOUNDS}
      >
        <ZoomTracker onZoomChange={setCurrentZoom} />
        <TileLayer key={activeBase.id} url={activeBase.url} />

        {overlays.rain && rainTileUrl && (
          <TileLayer key={rainTileUrl} url={rainTileUrl} opacity={opacity} zIndex={200} />
        )}

        {owmKey &&
          WEATHER_OVERLAYS.filter(({ id, requiresKey }) => requiresKey && overlays[id]).map(({ id }) => (
            <TileLayer
              key={id}
              url={`https://tile.openweathermap.org/map/${id}/{z}/{x}/{y}.png?appid=${owmKey}`}
              opacity={opacity}
              zIndex={210}
            />
          ))}

        {filteredFlights.map((flight) => (
          <AirplaneMarker
            key={flight.id}
            flight={flight}
            isSelected={selectedFlightID === flight.id}
            onSelect={(id) => setSelectedFlightID(id === -1 ? null : id)}
          />
        ))}

        {visibleAirports.map((airport) => (
          <AirportMarker
            key={airport.icao}
            airport={airport}
            isSelected={selectedAirport?.icao === airport.icao}
            onSelect={setSelectedAirport}
          />
        ))}
        <UserLocationMarker />
        <UserLocationButton userLocation={userLocation} />
        <RadarFlightStats />
        <FlightTrail />
      </MapContainer>
    </div>
  );
}
