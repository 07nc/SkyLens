import { beforeEach, describe, expect, it, vi } from "vitest";

describe("watchlistSlice", () => {
    beforeEach(() => {
        localStorage.clear();
        vi.resetModules();
    });

    it("adds and removes flights via toggleWatchlist and syncs localStorage", async () => {
        const { default: reducer, toggleWatchlist } = await import("../watchlistSlice");

        const flight = {
            id: "8007f4",
            callsign: "IGO623",
            airline: "IndiGo",
            model: "A20N",
        };

        let state = reducer([], toggleWatchlist(flight));
        expect(state).toHaveLength(1);
        expect(state[0].callsign).toBe("IGO623");
        expect(JSON.parse(localStorage.getItem("watchlist"))).toHaveLength(1);

        state = reducer(state, toggleWatchlist(flight));
        expect(state).toHaveLength(0);
        expect(JSON.parse(localStorage.getItem("watchlist"))).toHaveLength(0);
    });

    it("removes a specific flight via removeFromWatchlist and updates localStorage", async () => {
        const { default: reducer, toggleWatchlist, removeFromWatchlist } = await import(
            "../watchlistSlice"
        );

        let state = reducer([], toggleWatchlist({ id: "abc111", callsign: "AIC101" }));
        state = reducer(state, toggleWatchlist({ id: "def222", callsign: "IGO202" }));
        expect(state).toHaveLength(2);

        state = reducer(state, removeFromWatchlist("abc111"));
        expect(state).toHaveLength(1);
        expect(state[0].id).toBe("def222");
        expect(JSON.parse(localStorage.getItem("watchlist"))).toEqual([
            { id: "def222", callsign: "IGO202" },
        ]);
    });

    it("clears all flights and removes watchlist key from localStorage", async () => {
        const { default: reducer, toggleWatchlist, clearWatchlist } = await import(
            "../watchlistSlice"
        );

        let state = reducer([], toggleWatchlist({ id: "abc111", callsign: "AIC101" }));
        expect(localStorage.getItem("watchlist")).not.toBeNull();

        state = reducer(state, clearWatchlist());
        expect(state).toEqual([]);
        expect(localStorage.getItem("watchlist")).toBeNull();
    });
});
