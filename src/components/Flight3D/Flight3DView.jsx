import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MapGL from 'react-map-gl/maplibre';
import { Canvas } from 'react-three-map/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useFlights } from '../../context/FlightContext';
import { getDeadReckoningPos } from '../../utils/deadReckoning';
import { clamp, getNearbyTileUrls, getTimeLighting, TILE_URL } from './flight3dMath';
import AircraftModel3D from './AircraftModel3D';
import Flight3DControls from './Flight3DControls';
import Flight3DTelemetry from './Flight3DTelemetry';

function makeSky(skyColor, horizonColor, fogColor) {
    return {
        'sky-color': skyColor,
        'horizon-color': horizonColor,
        'fog-color': fogColor,
        'sky-horizon-blend': 0.6,
        'horizon-fog-blend': 0.72,
        'fog-ground-blend': 0.62,
    };
}

const MAP_LAYERS = ['satellite-base', 'satellite'];

const MAP_STYLE = {
    version: 8,
    sources: {
        'satellite-base': {
            type: 'raster',
            tiles: [TILE_URL],
            tileSize: 256,
            maxzoom: 10,
        },
        satellite: {
            type: 'raster',
            tiles: [TILE_URL],
            tileSize: 256,
            maxzoom: 16,
        },
    },
    layers: [
        { id: 'satellite-base', type: 'raster', source: 'satellite-base' },
        { id: 'satellite', type: 'raster', source: 'satellite' },
    ],
    sky: makeSky('#38bdf8', '#e0f2fe', '#dbeafe'),
};

const CHASE_CAMERA = { pitch: 72, zoom: 12.8, offset: 38 };
const COCKPIT_CAMERA = { pitch: 72, zoom: 13, offset: 0 };
const PLANE_HEIGHT = 3500;
const GLIDE_TIME = 30;

const PRELOAD_VIEWS = [
    { zoom: 9.2, pitch: 0, offset: CHASE_CAMERA.offset },
    { zoom: CHASE_CAMERA.zoom, pitch: CHASE_CAMERA.pitch, offset: CHASE_CAMERA.offset },
];

function getPlaneHeight(flight) {
    return flight && !flight.onGround ? PLANE_HEIGHT : 0;
}

function applyLighting(map, lighting) {
    if (!map) return;
    for (const layerId of MAP_LAYERS) {
        if (!map.getLayer(layerId)) continue;
        map.setPaintProperty(layerId, 'raster-brightness-max', lighting.brightness);
        map.setPaintProperty(layerId, 'raster-saturation', lighting.saturation);
        map.setPaintProperty(layerId, 'raster-contrast', lighting.contrast);
    }
    map.setSky(makeSky(lighting.skyColor, lighting.horizonColor, lighting.fogColor));
}

function setupTileQuality(map) {
    const source = map?.getSource('satellite');
    if (!source) return;
    source.calculateTileZoom = (reqZ, dist2d) => {
        const drop = Math.max(0, Math.log2(Math.max(1, dist2d / 0.00014)));
        return Math.min(reqZ, 16.5) - drop;
    };
}

function showPreloadView(map, flight, view) {
    map.jumpTo({
        center: [flight.longitude, flight.latitude],
        elevation: getPlaneHeight(flight),
        zoom: view.zoom,
        pitch: view.pitch,
        bearing: (flight.heading || 0) + view.offset,
    });
}

function moveMap(map, flight, mode, startTime, camera) {
    if (!map || !flight || mode === 'orbit' || !flight.speed) return;

    const elapsedSec = (performance.now() - startTime) / 1000;
    const heading = flight.heading || 0;
    const startPos = getDeadReckoningPos(flight.latitude, flight.longitude, heading, flight.speed, elapsedSec);
    const endPos = getDeadReckoningPos(flight.latitude, flight.longitude, heading, flight.speed, elapsedSec + GLIDE_TIME);

    map.jumpTo({
        center: [startPos.lon, startPos.lat],
        elevation: getPlaneHeight(flight),
        ...camera,
    });

    map.easeTo({
        center: [endPos.lon, endPos.lat],
        duration: GLIDE_TIME * 1000,
        easing: (t) => t,
        ...(mode === 'cockpit' ? { bearing: heading } : {}),
    });
}

function preloadNearbyTiles(map, cachedUrls) {
    if (!map) return;

    const center = map.getCenter();
    const targetZ = clamp(Math.floor(map.getZoom() + 1), 13, 16);
    const wideZ = targetZ > 13 ? targetZ - 1 : 10;

    const urls = [
        ...getNearbyTileUrls(center.lat, center.lng, targetZ, 2),
        ...getNearbyTileUrls(center.lat, center.lng, wideZ, 1),
    ];

    let count = 0;
    for (const url of urls) {
        if (cachedUrls.has(url)) continue;
        cachedUrls.add(url);
        fetch(url, { headers: { accept: 'image/webp,*/*' } }).catch(() => { });
        if (++count >= 6) break;
    }

    if (cachedUrls.size > 1500) {
        cachedUrls.clear();
    }
}

export default function Flight3DView() {
    const { flightId } = useParams();
    const navigate = useNavigate();
    const { liveFlights } = useFlights();

    const containerRef = useRef(null);
    const mapRef = useRef(null);
    const dragRef = useRef(null);
    const startTimeRef = useRef(0);
    const loadStepRef = useRef(0);
    const flightRef = useRef(null);
    const cachedUrlsRef = useRef(new Set());

    const [cameraMode, setCameraMode] = useState('chase');
    const [timeMode, setTimeMode] = useState('current');
    const [now, setNow] = useState(() => new Date());
    const [mapReady, setMapReady] = useState(false);
    const [modelReady, setModelReady] = useState(false);

    const isReady = mapReady && modelReady;
    const flight = liveFlights.find((f) => f.id === flightId);
    const hasFlight = Boolean(flight);
    const { latitude: flightLat, longitude: flightLon, speed: flightSpeed = 0, heading: flightHeading = 0 } = flight || {};
    const planeHeight = getPlaneHeight(flight);
    const lighting = useMemo(() => getTimeLighting(timeMode, now), [timeMode, now]);

    function getMap() {
        return mapRef.current?.getMap() || null;
    }

    function handleBack() {
        navigate('/');
    }

    function handleMapLoad() {
        const map = getMap();
        if (!map) return;
        setupTileQuality(map);
        map.setCenterClampedToGround(false);
        map.setCenterElevation(planeHeight);
        applyLighting(map, lighting);
    }

    useEffect(() => {
        flightRef.current = flight;
    }, [flight]);

    useEffect(() => {
        const map = mapRef.current?.getMap();
        if (!map) return;
        map.setCenterClampedToGround(false);
        map.setCenterElevation(planeHeight);
    }, [planeHeight]);

    useEffect(() => {
        startTimeRef.current = performance.now();
    }, [flightLat, flightLon]);

    useEffect(() => {
        if (!isReady || cameraMode === 'orbit' || !flightRef.current) return;

        function step() {
            moveMap(mapRef.current?.getMap(), flightRef.current, cameraMode, startTimeRef.current);
        }

        step();
        const timer = setInterval(step, 25000);
        return () => clearInterval(timer);
    }, [isReady, cameraMode, flightLat, flightLon, flightSpeed, flightHeading, planeHeight]);

    useEffect(() => {
        if (!isReady) return;

        function warm() {
            preloadNearbyTiles(mapRef.current?.getMap(), cachedUrlsRef.current);
        }

        warm();
        const timer = setInterval(warm, 2500);
        return () => clearInterval(timer);
    }, [isReady]);

    useEffect(() => {
        const fallback = setTimeout(() => {
            if (loadStepRef.current >= PRELOAD_VIEWS.length) return;
            const map = mapRef.current?.getMap();
            if (map && flightRef.current) {
                showPreloadView(map, flightRef.current, PRELOAD_VIEWS[PRELOAD_VIEWS.length - 1]);
            }
            loadStepRef.current = PRELOAD_VIEWS.length;
            startTimeRef.current = performance.now();
            setMapReady(true);
            setModelReady(true);
        }, 20000);

        return () => clearTimeout(fallback);
    }, []);

    useEffect(() => {
        applyLighting(mapRef.current?.getMap(), lighting);
    }, [lighting]);

    useEffect(() => {
        if (timeMode !== 'current') return;
        const timer = setInterval(() => setNow(new Date()), 60000);
        return () => clearInterval(timer);
    }, [timeMode]);

    useEffect(() => {
        const el = containerRef.current;
        if (!el || cameraMode === 'orbit') return;

        let pendingDelta = 0;
        let frameId = null;
        let resumeTimer = null;

        function applyZoom() {
            frameId = null;
            const map = mapRef.current?.getMap();
            const currentFlight = flightRef.current;
            if (!map || !currentFlight) return;

            const nextZoom = clamp(map.getZoom() - pendingDelta, 5, 17.5);
            pendingDelta = 0;

            if (!currentFlight.speed) {
                map.setZoom(nextZoom);
                return;
            }

            const elapsedSec = (performance.now() - startTimeRef.current) / 1000;
            const pos = getDeadReckoningPos(
                currentFlight.latitude,
                currentFlight.longitude,
                currentFlight.heading || 0,
                currentFlight.speed,
                elapsedSec
            );

            map.jumpTo({
                center: [pos.lon, pos.lat],
                elevation: getPlaneHeight(currentFlight),
                zoom: nextZoom,
            });

            clearTimeout(resumeTimer);
            resumeTimer = setTimeout(() => {
                moveMap(mapRef.current?.getMap(), flightRef.current, cameraMode, startTimeRef.current);
            }, 80);
        }

        function onWheel(e) {
            e.preventDefault();
            if (!isReady) return;

            const speed = e.ctrlKey ? 0.01 : 0.0025;
            pendingDelta += e.deltaY * speed;

            if (!frameId) {
                frameId = requestAnimationFrame(applyZoom);
            }
        }

        el.addEventListener('wheel', onWheel, { passive: false });
        return () => {
            el.removeEventListener('wheel', onWheel);
            if (frameId) cancelAnimationFrame(frameId);
            clearTimeout(resumeTimer);
        };
    }, [hasFlight, isReady, cameraMode]);

    function handleMapIdle(e) {
        const map = e?.target || getMap();
        if (!map || !flight || loadStepRef.current >= PRELOAD_VIEWS.length) return;
        if (map.isMoving() || !map.loaded() || !map.areTilesLoaded()) return;

        loadStepRef.current += 1;

        if (loadStepRef.current < PRELOAD_VIEWS.length) {
            showPreloadView(map, flight, PRELOAD_VIEWS[loadStepRef.current]);
            return;
        }

        startTimeRef.current = performance.now();
        setMapReady(true);
    }

    function handleSelectMode(mode) {
        setCameraMode(mode);
        const map = getMap();
        if (!map || !flight) return;

        if (mode === 'orbit') {
            map.stop();
            return;
        }

        const preset = mode === 'cockpit' ? COCKPIT_CAMERA : CHASE_CAMERA;
        const camera = {
            bearing: flightHeading + preset.offset,
            pitch: preset.pitch,
            zoom: preset.zoom,
        };

        if (!flight.speed) {
            map.jumpTo({ elevation: planeHeight, ...camera });
        } else {
            moveMap(map, flight, mode, startTimeRef.current, camera);
        }
    }

    function handleMouseDown(e) {
        if (!isReady || cameraMode !== 'chase' || e.button !== 0) return;
        dragRef.current = { x: e.clientX, y: e.clientY };
    }

    function handleMouseMove(e) {
        if (!dragRef.current || cameraMode !== 'chase') return;
        const map = getMap();
        if (!map) return;

        const dx = e.clientX - dragRef.current.x;
        const dy = e.clientY - dragRef.current.y;
        dragRef.current = { x: e.clientX, y: e.clientY };

        const bearing = map.getBearing() + dx * 0.35;
        const pitch = clamp(map.getPitch() - dy * 0.25, 15, 85);

        if (!flight.speed) {
            map.setBearing(bearing);
            map.setPitch(pitch);
            return;
        }

        moveMap(map, flight, cameraMode, startTimeRef.current, { bearing, pitch });
    }

    function handleMouseUp() {
        dragRef.current = null;
    }

    if (!flight) {
        return (
            <div style={{ height: '100%', padding: '24px', color: '#f1f5f9', background: '#0b0101' }}>
                <button onClick={handleBack} className="flight3d-btn">
                    ← Back to Radar
                </button>
                <p style={{ marginTop: '16px', color: '#94a3b8' }}>Finding flight {flightId}...</p>
            </div>
        );
    }

    return (
        <div
            ref={containerRef}
            style={{ position: 'relative', height: '100%', width: '100%', background: '#0b0101' }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
        >
            <MapGL
                ref={mapRef}
                initialViewState={{
                    longitude: flight.longitude,
                    latitude: flight.latitude,
                    zoom: PRELOAD_VIEWS[0].zoom,
                    pitch: PRELOAD_VIEWS[0].pitch,
                    bearing: flightHeading + PRELOAD_VIEWS[0].offset,
                }}
                maxPitch={85}
                maxZoom={17.5}
                dragPan={cameraMode === 'orbit'}
                scrollZoom={cameraMode === 'orbit'}
                doubleClickZoom={cameraMode === 'orbit'}
                maxTileCacheSize={4000}
                maxTileCacheZoomLevels={150}
                fadeDuration={0}
                onLoad={handleMapLoad}
                onIdle={handleMapIdle}
                mapStyle={MAP_STYLE}
                style={{ width: '100%', height: '100%' }}
            >
                <Canvas
                    overlay
                    frameloop="never"
                    gl={{ autoClear: true }}
                    latitude={flight.latitude}
                    longitude={flight.longitude}
                >
                    <ambientLight intensity={lighting.ambient} />
                    <directionalLight
                        position={[100, 200, 100]}
                        intensity={lighting.sun}
                        color={lighting.lightColor}
                    />
                    <group position={[0, planeHeight, 0]}>
                        <Suspense fallback={null}>
                            <AircraftModel3D
                                flight={flight}
                                visible={cameraMode !== 'cockpit'}
                                cameraMode={cameraMode}
                                mapRef={mapRef}
                                isReady={isReady}
                                onReady={setModelReady}
                            />
                        </Suspense>
                    </group>
                </Canvas>
            </MapGL>

            <Flight3DControls
                cameraMode={cameraMode}
                onSelectMode={handleSelectMode}
                timeMode={timeMode}
                onSelectTime={setTimeMode}
                onBack={handleBack}
            />

            <Flight3DTelemetry flight={flight} />

            <div className={`flight3d-loader ${isReady ? 'hidden' : ''}`}>
                <div className="flight3d-spinner" />
                <p style={{ margin: 0, fontSize: '14px', color: '#94a3b8' }}>
                    Loading 3D view for <strong style={{ color: '#f1f5f9' }}>{flight.callsign}</strong>
                </p>
                <button onClick={handleBack} className="flight3d-btn">
                    ← Back to Radar
                </button>
            </div>
        </div>
    );
}