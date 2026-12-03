import { Info, Navigation } from 'lucide-react';
import { useMemo, useState } from 'react';
import LocationInput from '../navigation/LocationInput';
import MapView from '../navigation/MapView';
import RouteCard from '../navigation/RouteCard';
import { journeys } from '../navigation/journeys';
import useGeolocation from '../navigation/useGeolocation';

export default function NavigatePage({onStartJourney}) {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [displayedJourneyId, setDisplayedJourneyId] = useState(null);
  const [selectedRouteId, setSelectedRouteId] = useState(null);
  const { location, loading, error, requestLocation } = useGeolocation();
  const matchingJourney = useMemo(
    () => journeys.find((journey) => journey.origin === origin && journey.destination === destination),
    [origin, destination],
  );
  const displayedJourney = matchingJourney?.id === displayedJourneyId ? matchingJourney : null;
  const routes = displayedJourney?.alternatives ?? [];
  const selectedRoute = routes.find((route) => route.id === selectedRouteId);

  function handleOriginChange(value) {
    setOrigin(value);
    setDestination('');
    setDisplayedJourneyId(null);
    setSelectedRouteId(null);
  }

  function handleDestinationChange(value) {
    setDestination(value);
    setDisplayedJourneyId(null);
    setSelectedRouteId(null);
  }

  function handleFindRoutes() {
    if (!matchingJourney) return;
    setDisplayedJourneyId(matchingJourney.id);
    setSelectedRouteId(matchingJourney.alternatives[0].id);
  }

  function handleSelectRoute(route) {
    setSelectedRouteId(route.id);
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div className="eyebrow"><Navigation size={15} /> YOUR JOURNEY</div>
        <h1>Where are you headed?</h1>
        <p>Compare predefined walking route alternatives around UMass Amherst.</p>
      </div>
      <div className="navigate-layout">
        <aside className="route-sidebar">
          <section className="card route-planner">
            <h2>Plan your route</h2>
            <p className="section-description">Choose from supported campus and downtown locations.</p>
            <LocationInput
              origin={origin}
              destination={destination}
              onOriginChange={handleOriginChange}
              onDestinationChange={handleDestinationChange}
              onFindRoutes={handleFindRoutes}
            />
          </section>
          {routes.length > 0 && (
            <section className="route-options" aria-labelledby="compare-routes-heading">
              <div className="section-heading">
                <h2 id="compare-routes-heading">Compare routes</h2>
                <span className="small-tag">2 alternatives</span>
              </div>
              {routes.map((route) => (
                <RouteCard
                  key={route.id}
                  route={route}
                  selected={route.id === selectedRouteId}
                  onSelect={handleSelectRoute}
                />
              ))}
              <button
                type="button"
                className="btn btn-primary full-width"
                disabled={!selectedRoute}
                onClick={() => onStartJourney?.(selectedRoute)}
              >
                Start Journey
              </button>
            </section>
          )}
        </aside>
        <section className="card map-panel">
          <div className="map-header">
            <div>
              <h2>Route overview</h2>
              <p>{displayedJourney ? `${displayedJourney.origin} to ${displayedJourney.destination}` : 'UMass Amherst and Amherst, Massachusetts'}</p>
            </div>
          </div>
          <MapView
            routes={routes}
            selectedRouteId={selectedRouteId}
            userLocation={location}
            onLocate={requestLocation}
            onSelectRoute={handleSelectRoute}
          />
          {loading && <p className="location-status" role="status">Finding your location…</p>}
          {error && <p className="location-status location-error" role="alert">{error}</p>}
          {location && !error && !loading && <p className="location-status" role="status">Your current location is shown on the map.</p>}
          <div className="map-legend">
            <div><span className="legend-line fastest-line" />Fastest</div>
            <div><span className="legend-line safety-line" />Safety-first</div>
          </div>
        </section>
      </div>
    </div>
  );
}
