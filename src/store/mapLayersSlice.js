import { createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = 'mapLayers';

export const BASE_LAYERS = [
    { id: 'dark', label: 'Dark Radar', url: 'https://tiles.stadiamaps.com/tiles/stamen_toner_dark/{z}/{x}/{y}{r}.jpg' },
    { id: 'satellite', label: 'Satellite', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}' },
    { id: 'terrain', label: 'Terrain', url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png' },
];

export const WEATHER_OVERLAYS = [
    { id: 'rain', label: 'Rain Radar', legend: 'Light → Heavy', gradient: 'linear-gradient(90deg, #38bdf8, #22c55e, #eab308, #ef4444)' },
    { id: 'clouds_new', label: 'Cloud Cover', requiresKey: true, legend: '0% → 100%', gradient: 'linear-gradient(90deg, #334155, #cbd5e1, #ffffff)' },
    { id: 'pressure_new', label: 'Pressure', requiresKey: true, legend: '980 → 1040 hPa', gradient: 'linear-gradient(90deg, #3b82f6, #22c55e, #ef4444)' },
    { id: 'wind_new', label: 'Wind', requiresKey: true, legend: '0 → 30+ m/s', gradient: 'linear-gradient(90deg, #38bdf8, #facc15, #f43f5e)' },
    { id: 'temp_new', label: 'Temperature', requiresKey: true, legend: '-20°C → 45°C', gradient: 'linear-gradient(90deg, #6366f1, #22c55e, #ef4444)' },
    { id: 'precipitation_new', label: 'Precipitation', requiresKey: true, legend: '0 → 50+ mm', gradient: 'linear-gradient(90deg, #0ea5e9, #eab308, #ef4444)' },
];

const defaultState = {
    baseLayer: 'dark',
    overlays: { rain: false, clouds_new: false, pressure_new: false, wind_new: false, temp_new: false, precipitation_new: false },
    opacity: 0.7,
};

const clampOpacity = (v) => Math.min(1, Math.max(0.1, Number(v) || 0.7));
const save = (state) => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

function loadState() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
        if (!saved) return defaultState;
        return {
            baseLayer: BASE_LAYERS.some((l) => l.id === saved.baseLayer) ? saved.baseLayer : 'dark',
            overlays: { ...defaultState.overlays, ...saved.overlays },
            opacity: clampOpacity(saved.opacity),
        };
    } catch {
        return defaultState;
    }
}

const mapLayersSlice = createSlice({
    name: 'mapLayers',
    initialState: loadState,
    reducers: {
        setBaseLayer: (state, action) => {
            state.baseLayer = action.payload;
            save(state);
        },
        toggleOverlay: (state, action) => {
            state.overlays[action.payload] = !state.overlays[action.payload];
            save(state);
        },
        setOverlayOpacity: (state, action) => {
            state.opacity = clampOpacity(action.payload);
            save(state);
        },
    },
});

export const { setBaseLayer, toggleOverlay, setOverlayOpacity } = mapLayersSlice.actions;
export default mapLayersSlice.reducer;
