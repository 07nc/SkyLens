import { describe, expect, test } from 'vitest';
import { getDeadReckoningPos } from '../deadReckoning';

describe('getDeadReckoningPos', () => {
    test('returns unchanged coordinates when speed is zero or coords are missing', () => {
        expect(getDeadReckoningPos(28.55, 77.1, 90, 0, 10)).toEqual({ lat: 28.55, lon: 77.1 });
        expect(getDeadReckoningPos(null, 77.1, 90, 200, 10)).toEqual({ lat: null, lon: 77.1 });
    });

    test('moves north when heading is 0 degrees', () => {
        const next = getDeadReckoningPos(20, 75, 0, 111, 10);
        expect(next.lat).toBeCloseTo(20.01, 5);
        expect(next.lon).toBeCloseTo(75, 5);
    });

    test('moves east when heading is 90 degrees', () => {
        const next = getDeadReckoningPos(0, 75, 90, 111, 10);
        expect(next.lat).toBeCloseTo(0, 5);
        expect(next.lon).toBeCloseTo(75.01, 5);
    });
});
