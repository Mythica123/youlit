import { journeys } from './journeys';

const origins = [...new Set(journeys.map((journey) => journey.origin))];

export default function LocationInput({
  origin,
  destination,
  onOriginChange,
  onDestinationChange,
  onFindRoutes,
}) {
  const availableDestinations = journeys
    .filter((journey) => journey.origin === origin)
    .map((journey) => journey.destination);
  const hasMatchingJourney = journeys.some(
    (journey) => journey.origin === origin && journey.destination === destination,
  );
  const unsupportedCombination = origin && destination && !hasMatchingJourney;

  return (
    <div className="location-input">
      <div className="location-field">
        <label htmlFor="origin">Starting point</label>
        <select
          id="origin"
          className="form-control"
          value={origin}
          onChange={(event) => onOriginChange(event.target.value)}
        >
          <option value="">Select a starting point</option>
          {origins.map((place) => <option key={place} value={place}>{place}</option>)}
        </select>
      </div>
      <div className="location-field">
        <label htmlFor="destination">Destination</label>
        <select
          id="destination"
          className="form-control"
          value={destination}
          onChange={(event) => onDestinationChange(event.target.value)}
          disabled={!origin}
        >
          <option value="">Select a destination</option>
          {availableDestinations.map((place) => <option key={place} value={place}>{place}</option>)}
        </select>
      </div>
      {unsupportedCombination ? (
        <p className="location-message" role="status">
          No predefined journey supports that combination. Choose a destination available for this starting point.
        </p>
      ) : (
        <p className="location-message">
          Only the listed campus and downtown locations have predefined demo routes.
        </p>
      )}
      <button
        type="button"
        className="btn btn-primary full-width"
        onClick={onFindRoutes}
        disabled={!hasMatchingJourney}
      >
        Find Routes
      </button>
    </div>
  );
}
