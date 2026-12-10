import { createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = 'skyAlerts';

const clampRadius = (val) => Math.min(50, Math.max(5, Math.round(Number(val) || 20)));
const clampElevation = (val) => Math.min(60, Math.max(5, Math.round(Number(val) || 15)));
const save = (state) => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

const defaultState = {
    enabled: true,
    radiusKm: 20,
    minElevationDeg: 15,
    browserPush: false,
};

function loadState() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
        if (!saved) return defaultState;
        return {
            enabled: saved.enabled ?? true,
            radiusKm: clampRadius(saved.radiusKm),
            minElevationDeg: clampElevation(saved.minElevationDeg),
            browserPush: Boolean(saved.browserPush),
        };
    } catch {
        return defaultState;
    }
}

const skyAlertsSlice = createSlice({
    name: 'skyAlerts',
    initialState: loadState,
    reducers: {
        setSkyAlertsEnabled: (state, action) => {
            state.enabled = Boolean(action.payload);
            save(state);
        },
        setRadiusKm: (state, action) => {
            state.radiusKm = clampRadius(action.payload);
            save(state);
        },
        setMinElevationDeg: (state, action) => {
            state.minElevationDeg = clampElevation(action.payload);
            save(state);
        },
        setBrowserPush: (state, action) => {
            state.browserPush = Boolean(action.payload);
            save(state);
        },
    },
});

export const {
    setSkyAlertsEnabled,
    setRadiusKm,
    setMinElevationDeg,
    setBrowserPush,
} = skyAlertsSlice.actions;

export default skyAlertsSlice.reducer;
