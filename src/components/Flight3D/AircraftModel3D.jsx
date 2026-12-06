import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { coordsToVector3 } from 'react-three-map/maplibre';
import { getDeadReckoningPos } from '../../utils/deadReckoning';
import { getClimbPitch, getPlaneScale } from './flight3dMath';

export default function AircraftModel3D({ flight, visible, cameraMode, mapRef, isReady, onReady }) {
    const { scene } = useGLTF('/DC8_AFRC_AIR_0824.glb');
    const modelRef = useRef();
    const orbitStartRef = useRef(0);

    useEffect(() => {
        onReady?.(true);
    }, [onReady]);

    useEffect(() => {
        orbitStartRef.current = performance.now();
        if (modelRef.current) {
            modelRef.current.position.set(0, 0, 0);
        }
        if (isReady && mapRef.current) {
            mapRef.current.getMap().triggerRepaint();
        }
    }, [flight.latitude, flight.longitude, isReady, mapRef]);

    useFrame(() => {
        const map = mapRef.current?.getMap();
        if (!modelRef.current || !map || !isReady) return;

        modelRef.current.scale.setScalar(getPlaneScale(map.getZoom()));
        if (!flight.speed) return;

        let targetLat;
        let targetLon;

        if (cameraMode === 'orbit') {
            const elapsed = (performance.now() - orbitStartRef.current) / 1000;
            const next = getDeadReckoningPos(flight.latitude, flight.longitude, flight.heading || 0, flight.speed, elapsed);
            targetLat = next.lat;
            targetLon = next.lon;
            map.triggerRepaint();
        } else {
            const center = map.getCenter();
            targetLat = center.lat;
            targetLon = center.lng;
        }

        const pos = coordsToVector3(
            { latitude: targetLat, longitude: targetLon, altitude: 0 },
            { latitude: flight.latitude, longitude: flight.longitude, altitude: 0 }
        );
        modelRef.current.position.set(pos[0], 0, pos[2]);
    });

    const yaw = Math.PI - ((flight.heading || 0) * Math.PI) / 180;
    const pitch = getClimbPitch(flight.verticalRate);

    return (
        <group ref={modelRef} scale={7500} rotation={[0, yaw, 0]} visible={visible}>
            <group rotation={[-pitch, 0, 0]}>
                <primitive object={scene} />
            </group>
        </group>
    );
}