import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import FlightFinderForm from "../FlightFinderForm";

describe("FlightFinderForm", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    afterEach(() => {
        cleanup();
    });

    it("blocks empty submission and shows validation error", async () => {
        const user = userEvent.setup();
        const onSearch = vi.fn();
        render(<FlightFinderForm onSearch={onSearch} />);

        await user.click(screen.getByRole("button", { name: /search flight/i }));

        expect(screen.getByRole("alert")).toHaveTextContent(/origin or destination/i);
        expect(onSearch).not.toHaveBeenCalled();
    });

    it("validates IATA/ICAO format and prevents origin === destination", async () => {
        const user = userEvent.setup();
        const onSearch = vi.fn();
        render(<FlightFinderForm onSearch={onSearch} />);

        const originInput = screen.getByLabelText(/^origin$/i);
        const destInput = screen.getByLabelText(/^destination$/i);

        await user.type(originInput, "X1");
        await user.click(screen.getByRole("button", { name: /search flight/i }));
        expect(screen.getByRole("alert")).toHaveTextContent(/valid 3-letter IATA/i);
        expect(onSearch).not.toHaveBeenCalled();

        await user.clear(originInput);
        await user.type(originInput, "DEL");
        await user.type(destInput, "DEL");
        await user.click(screen.getByRole("button", { name: /search flight/i }));
        expect(screen.getByRole("alert")).toHaveTextContent(/cannot be the same/i);
        expect(onSearch).not.toHaveBeenCalled();
    });

    it("swaps origin and destination when Swap button is clicked", async () => {
        const user = userEvent.setup();
        render(<FlightFinderForm onSearch={vi.fn()} />);

        const originInput = screen.getByLabelText(/^origin$/i);
        const destInput = screen.getByLabelText(/^destination$/i);

        await user.type(originInput, "DEL");
        await user.type(destInput, "BOM");
        await user.click(screen.getByRole("button", { name: /swap origin and destination/i }));

        expect(originInput).toHaveValue("BOM");
        expect(destInput).toHaveValue("DEL");
    });

    it("submits valid form and persists recent search", async () => {
        const user = userEvent.setup();
        const onSearch = vi.fn();
        render(<FlightFinderForm onSearch={onSearch} />);

        await user.type(screen.getByLabelText(/^origin$/i), "del");
        await user.type(screen.getByLabelText(/^destination$/i), "bom");
        await user.click(screen.getByRole("button", { name: /search flight/i }));

        expect(onSearch).toHaveBeenCalledTimes(1);
        expect(onSearch).toHaveBeenCalledWith(
            expect.objectContaining({
                origin: "DEL",
                destination: "BOM",
                sortBy: "departure",
            })
        );
        expect(screen.getByRole("button", { name: /DEL → BOM/i })).toBeInTheDocument();
    });
});
