import "@testing-library/jest-dom/vitest";
import { configureStore } from "@reduxjs/toolkit";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import watchlistReducer, { toggleWatchlist } from "../../../store/watchlistSlice";
import mapLayersReducer from "../../../store/mapLayersSlice";
import skyAlertsReducer from "../../../store/skyAlertsSlice";
import Navbar from "../NavBar";

vi.mock("../../../context/FlightContext", () => ({
    useFlights: () => ({
        liveFlights: [],
        selectedFlightID: null,
        setSelectedFlightID: vi.fn(),
        selectedAirport: null,
        setSelectedAirport: vi.fn(),
        userLocation: null,
        setUserLocation: vi.fn(),
    }),
}));

function createTestStore() {
    return configureStore({
        reducer: {
            watchlist: watchlistReducer,
            mapLayers: mapLayersReducer,
            skyAlerts: skyAlertsReducer,
        },
    });
}

describe("NavBar integration", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    afterEach(() => {
        cleanup();
    });

    it("updates Watchlist badge count when store changes and navigates between routes", async () => {
        const user = userEvent.setup();
        const store = createTestStore();

        render(
            <Provider store={store}>
                <MemoryRouter initialEntries={["/"]}>
                    <Navbar />
                    <Routes>
                        <Route path="/" element={<div>Radar Page</div>} />
                        <Route path="/finder" element={<div>Finder Page</div>} />
                    </Routes>
                </MemoryRouter>
            </Provider>
        );

        expect(screen.getByText("Radar Page")).toBeInTheDocument();

        const watchlistBtn = screen.getByRole("button", { name: /watchlist/i });
        expect(watchlistBtn).not.toHaveTextContent("1");

        act(() => {
            store.dispatch(
                toggleWatchlist({ id: "8007f4", callsign: "IGO623", airline: "IndiGo" })
            );
        });

        expect(watchlistBtn).toHaveTextContent("1");

        await user.click(screen.getByRole("button", { name: /flight finder/i }));
        expect(screen.getByText("Finder Page")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /live radar/i }));
        expect(screen.getByText("Radar Page")).toBeInTheDocument();
    });
});
