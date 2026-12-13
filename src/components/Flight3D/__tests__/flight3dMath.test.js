import { describe, expect, test } from 'vitest';
import {
    clamp,
    getClimbPitch,
    getPlaneScale,
    getNearbyTileUrls,
    getTimeLighting,
} from '../flight3dMath';

describe('flight3dMath', () => {
    test('clamp keeps a value inside min and max', () => {
        expect(clamp(5, 0, 10)).toBe(5);
        expect(clamp(-3, 0, 10)).toBe(0);
        expect(clamp(25, 0, 10)).toBe(10);
    });

    test('getClimbPitch clamps climb angle between -0.2 and 0.2', () => {
        expect(getClimbPitch(0)).toBe(0);
        expect(getClimbPitch(1000)).toBeCloseTo(0.1);
        expect(getClimbPitch(5000)).toBe(0.2);
        expect(getClimbPitch(-4000)).toBe(-0.2);
    });

    test('getPlaneScale stays between 500 and 12000', () => {
        expect(getPlaneScale(15.2)).toBeCloseTo(1150);
        expect(getPlaneScale(10)).toBe(12000);
        expect(getPlaneScale(20)).toBe(500);
    });

    test('getTimeLighting returns presets for day, evening, and night', () => {
        const day = getTimeLighting('day');
        const evening = getTimeLighting('evening');
        const night = getTimeLighting('night');

        expect(day.skyColor).toBe('#38bdf8');
        expect(evening.skyColor).toBe('#1e1b4b');
        expect(night.skyColor).toBe('#020617');
        expect(day.brightness).toBeGreaterThan(evening.brightness);
        expect(evening.brightness).toBeGreaterThan(night.brightness);
    });

    test('getTimeLighting adjusts current mode using time of day', () => {
        expect(getTimeLighting('current', new Date(2026, 0, 1, 12, 0)).skyColor).toBe('#38bdf8');
        expect(getTimeLighting('current', new Date(2026, 0, 1, 6, 30)).horizonColor).toBe('#fed7aa');
        expect(getTimeLighting('current', new Date(2026, 0, 1, 18, 30)).horizonColor).toBe('#f97316');
        expect(getTimeLighting('current', new Date(2026, 0, 1, 1, 0)).skyColor).toBe('#020617');
    });

    test('getNearbyTileUrls returns a 3x3 grid of tile URLs around a point', () => {
        const urls = getNearbyTileUrls(28.55, 77.1, 14, 1);
        expect(urls).toHaveLength(9);
        expect(urls[0]).toContain('/tile/14/');
    });
});
