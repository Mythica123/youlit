import { Info, Navigation } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import LocationInput from '../navigation/LocationInput';
import MapView from '../navigation/MapView';
import RouteCard from '../navigation/RouteCard';
import { findWalkingRoutes, geocodePlace } from '../navigation/routing';
import useGeolocation from '../navigation/useGeolocation';

export default function NavigatePage({onStartJourney}) {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [originPlace, setOriginPlace] = useState(null);
  const [destinationPlace, setDestinationPlace] = useState(null);
  const [matchedPlaces, setMatchedPlaces] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState(null);
  const [loadingRoutes, setLoadingRoutes] = useState(false);
  const [routeError, setRouteError] = useState(null);
  const requestController = useRef(null);
  const { location, loading, error, requestLocation } = useGeolocation();
  const selectedRoute = routes.find((route) => route.id === selectedRouteId);

  useEffect(() => () => requestController.current?.abort(), []);

  function clearSearchResults() {
    requestController.current?.abort();
    requestController.current = null;
    setRoutes([]);
    setMatchedPlaces(null);
    setSelectedRouteId(null);
    setRouteError(null);
    setLoadingRoutes(false);
  }

  function handleOriginChange(value) {
    setOrigin(value);
    setOriginPlace(null);
    clearSearchResults();
  }

  function handleDestinationChange(value) {
    setDestination(value);
    setDestinationPlace(null);
    clearSearchResults();
  }

  function handleOriginPlaceSelect(place) {
    setOrigin(place.name);
    setOriginPlace(place);
    clearSearchResults();
  }

  function handleDestinationPlaceSelect(place) {
    setDestination(place.name);
    setDestinationPlace(place);
    clearSearchResults();
  }

  async function handleFindRoutes() {
    clearSearchResults();
    const controller = new AbortController();
    requestController.current = controller;
    setLoadingRoutes(true);

    try {
      const [matchedOrigin, matchedDestination] = await Promise.all([
        originPlace || geocodePlace(origin, controller.signal),
        destinationPlace || geocodePlace(destination, controller.signal),
      ]);
      const foundRoutes = await findWalkingRoutes(
        matchedOrigin,
        matchedDestination,
        controller.signal,
      );
      if (requestController.current !== controller) return;
      setMatchedPlaces({ origin: matchedOrigin, destination: matchedDestination });
      setRoutes(foundRoutes);
      setSelectedRouteId(foundRoutes[0]?.id ?? null);
    } catch (requestError) {
      if (requestError.name !== 'AbortError' && requestController.current === controller) {
        setRouteError(requestError.message || 'Unable to find walking routes. Please try again.');
      }
    } finally {
      if (requestController.current === controller) {
        requestController.current = null;
        setLoadingRoutes(false);
      }
    }
  }

  function handleSelectRoute(route) {
    setSelectedRouteId(route.id);
  }

  function handleStartJourney() {
    if (selectedRoute) onStartJourney?.(selectedRoute);
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div className="eyebrow"><Navigation size={15} /> YOUR JOURNEY</div>
        <h1>Where are you headed?</h1>
        <p>Find walking routes between mappable places using OpenStreetMap-based services.</p>
      </div>
      <div className="navigate-layout">
        <aside className="route-sidebar">
          <section className="card route-planner">
            <h2>Plan your route</h2>
            <p className="section-description">Enter an address, landmark, or place name.</p>
            <LocationInput
              origin={origin}
              destination={destination}
              originPlace={originPlace}
              destinationPlace={destinationPlace}
              onOriginChange={handleOriginChange}
              onDestinationChange={handleDestinationChange}
              onOriginPlaceSelect={handleOriginPlaceSelect}
              onDestinationPlaceSelect={handleDestinationPlaceSelect}
              onFindRoutes={handleFindRoutes}
              loading={loadingRoutes}
            />
          </section>
          {routeError && <p className="location-status location-error" role="alert">{routeError}</p>}
          {routes.length > 0 && (
            <section className="route-options" aria-labelledby="compare-routes-heading">
              <div className="section-heading">
                <h2 id="compare-routes-heading">Compare routes</h2>
                <span className="small-tag">{routes.length} {routes.length === 1 ? 'route' : 'alternatives'}</span>
              </div>
              {routes.map((route) => (
                <RouteCard
                  key={route.id}
                  route={route}
                  selected={route.id === selectedRouteId}
                  onSelect={handleSelectRoute}
                />
              ))}
              <div className="info-note">
                <Info size={17} aria-hidden="true" />
                <p>Walking routes are generated from OpenStreetMap data. “Safety-first” is only an alternative route; street lighting, open-business, and foot-traffic explanations are illustrative demo data, not verified for these streets.</p>
              </div>
              <button type="button" className="btn btn-primary full-width" disabled={!selectedRoute} onClick={handleStartJourney}>
                Start Journey
              </button>
            </section>
          )}
        </aside>
        <section className="card map-panel">
          <div className="map-header">
            <div>
              <h2>Route overview</h2>
              <p>{matchedPlaces ? `${matchedPlaces.origin.name} to ${matchedPlaces.destination.name}` : 'Search for a place to begin'}</p>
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
