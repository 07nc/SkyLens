import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LiveMap from './components/Map/LiveMap';
import { FlightProvider } from './context/FlightContext';
import NavBar from './components/UI/NavBar';
import FlightSidePanel from './components/Details/FlightSidePanel';
import { ErrorBoundary } from 'react-error-boundary';
import AirportDetailsPanel from './components/Airport/AirportDetailsPanel';
const FlightFinderView = lazy(() => import('./components/Flight-Finder/FlightFinderView'));
const Flight3DView = lazy(() => import('./components/Flight3D/Flight3DView'));

function RadarView() {
  return (
    <>
      <LiveMap />
      <FlightSidePanel />
      <AirportDetailsPanel />
    </>
  );
}

function App() {
  return (


    <BrowserRouter>
      <FlightProvider>
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
          <NavBar />
          <div style={{ height: '100%', width: '100vw', flex: 1, position: 'relative', overflow: 'hidden' }}>
            <ErrorBoundary fallback={<p style={{ color: '#f1f5f9', padding: '24px' }}>Something went wrong.</p>}>
              <Suspense fallback={<p style={{ color: '#94a3b8', padding: '24px' }}>Loading...</p>}>

                <Routes>
                  <Route path="/" element={<RadarView />} />
                  <Route path="/finder" element={<FlightFinderView />} />
                  <Route path="/flight/:flightId/3d" element={<Flight3DView />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </div>
        </div>
      </FlightProvider>
    </BrowserRouter>
  );
}

export default App;