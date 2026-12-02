export function getDeadReckoningPos(lat, lon, heading = 0, speed = 0, seconds = 1) {
    if (!speed || lat == null || lon == null) {
        return { lat, lon };
    }

    const rad = (heading * Math.PI) / 180;
    const dx = (speed * Math.cos(rad)) / 111000;
    const dy = (speed * Math.sin(rad)) / (111000 * Math.cos((lat * Math.PI) / 180));

    return {
        lat: lat + dx * seconds,
        lon: lon + dy * seconds,
    };
}
