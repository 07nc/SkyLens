import { describe, expect, it } from "vitest";
import {
    bearingDeg,
    compassDirection,
    elevationAngleDeg,
    haversineKm,
} from "../geo";

describe("geo utilities", () => {
    describe("haversineKm", () => {
        it("returns 0 for identical coordinates", () => {
            expect(haversineKm([28.5562, 77.1], [28.5562, 77.1])).toBeCloseTo(0, 5);
        });

        it("computes accurate great-circle distance between DEL and BOM", () => {
            const del = { lat: 28.5562, lon: 77.1 };
            const bom = { lat: 19.0896, lon: 72.8656 };
            const km = haversineKm(del, bom);
            expect(km).toBeGreaterThan(1130);
            expect(km).toBeLessThan(1160);
        });

        it("returns null for invalid inputs", () => {
            expect(haversineKm(null, [28.5, 77.1])).toBeNull();
        });
    });

    describe("bearingDeg & compassDirection", () => {
        it("returns ~0 deg (N) for due north target", () => {
            const bearing = bearingDeg([20.0, 77.0], [21.0, 77.0]);
            expect(bearing).toBeCloseTo(0, 1);
            expect(compassDirection(bearing)).toBe("N");
        });

        it("returns ~90 deg (E) for due east target", () => {
            const bearing = bearingDeg([0.0, 77.0], [0.0, 78.0]);
            expect(bearing).toBeCloseTo(90, 1);
            expect(compassDirection(bearing)).toBe("E");
        });

        it("maps intercardinal angles properly", () => {
            expect(compassDirection(45)).toBe("NE");
            expect(compassDirection(225)).toBe("SW");
            expect(compassDirection(359)).toBe("N");
        });
    });

    describe("elevationAngleDeg", () => {
        it("returns 45 degrees when altitude equals ground distance", () => {
            expect(elevationAngleDeg(10000, 10)).toBeCloseTo(45, 4);
        });

        it("identifies aircraft above the 15-degree sky visibility threshold", () => {
            const visibleAngle = elevationAngleDeg(7315, 8.4);
            expect(visibleAngle).toBeGreaterThanOrEqual(15);

            const lowAngle = elevationAngleDeg(3000, 20);
            expect(lowAngle).toBeLessThan(15);
        });

        it("returns 90 degrees directly overhead (0 km distance)", () => {
            expect(elevationAngleDeg(5000, 0)).toBeCloseTo(90, 4);
        });
    });
});
