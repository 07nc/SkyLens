import { configureStore } from '@reduxjs/toolkit';
import watchlistReducer from './watchlistSlice';
import mapLayersReducer from './mapLayersSlice';
import skyAlertsReducer from './skyAlertsSlice';

export const store = configureStore({
    reducer: {
        watchlist: watchlistReducer,
        mapLayers: mapLayersReducer,
        skyAlerts: skyAlertsReducer,
    },
});

export default store;
