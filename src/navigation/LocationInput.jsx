import { useEffect, useState } from 'react';
import { searchPlaces } from './routing';

function PlaceAutocomplete({
  id,
  label,
  value,
  selectedPlace,
  placeholder,
  onChange,
  onSelect,
}) {
  const [suggestionState, setSuggestionState] = useState({
    places: [],
    loading: false,
    error: null,
    searched: false,
  });
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const showSuggestions = isOpen && (
    suggestionState.loading
    || suggestionState.error
    || suggestionState.searched
    || suggestionState.places.length > 0
  );

  useEffect(() => {
    if (value.trim().length < 3 || selectedPlace?.name === value) return undefined;

    const controller = new AbortController();
    const timeoutId = setTimeout(async () => {
      setSuggestionState({ places: [], loading: true, error: null, searched: false });
      setIsOpen(true);
      try {
        const places = await searchPlaces(value, controller.signal);
        if (!controller.signal.aborted) {
          setSuggestionState({ places, loading: false, error: null, searched: true });
          setIsOpen(true);
          setActiveIndex(-1);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setSuggestionState({ places: [], loading: false, error: error.message, searched: true });
          setIsOpen(true);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [value, selectedPlace]);

  function choosePlace(place) {
    onSelect(place);
    setSuggestionState({ places: [], loading: false, error: null, searched: false });
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown' && suggestionState.places.length) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => (index + 1) % suggestionState.places.length);
    } else if (event.key === 'ArrowUp' && suggestionState.places.length) {
      event.preventDefault();
      setActiveIndex((index) => (
        index <= 0 ? suggestionState.places.length - 1 : index - 1
      ));
    } else if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault();
      choosePlace(suggestionState.places[activeIndex]);
    } else if (event.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  }

  return (
    <div
      className="place-autocomplete"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }}
    >
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className="form-control"
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={Boolean(showSuggestions)}
        aria-controls={`${id}-suggestions`}
        aria-activedescendant={activeIndex >= 0 ? `${id}-suggestion-${activeIndex}` : undefined}
        value={value}
        onChange={(event) => {
          setSuggestionState({ places: [], loading: false, error: null, searched: false });
          setIsOpen(false);
          setActiveIndex(-1);
          onChange(event.target.value);
        }}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsOpen(suggestionState.loading || suggestionState.searched || suggestionState.places.length > 0)}
        placeholder={placeholder}
        autoComplete="off"
        required
      />
      {showSuggestions && (
        <div className="place-suggestions" id={`${id}-suggestions`} role="listbox" aria-label={`${label} suggestions`}>
          {suggestionState.loading && <div className="place-suggestion-status" role="status">Searching places…</div>}
          {suggestionState.error && <div className="place-suggestion-status" role="status">Suggestions unavailable. You can still search this place name.</div>}
          {suggestionState.places.map((place, index) => (
            <button
              type="button"
              role="option"
              aria-selected={index === activeIndex}
              id={`${id}-suggestion-${index}`}
              className="place-suggestion"
              key={place.id}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => choosePlace(place)}
            >
              <span>{place.name}</span>
            </button>
          ))}
          {!suggestionState.loading && !suggestionState.error && suggestionState.places.length === 0 && (
            <div className="place-suggestion-status">No suggestions found. You can still search this place name.</div>
          )}
        </div>
      )}
    </div>
  );
}

export default function LocationInput({
  origin,
  destination,
  originPlace,
  destinationPlace,
  onOriginChange,
  onDestinationChange,
  onOriginPlaceSelect,
  onDestinationPlaceSelect,
  onFindRoutes,
  loading,
}) {
  return (
    <form
      className="location-input"
      onSubmit={(event) => {
        event.preventDefault();
        onFindRoutes();
      }}
    >
      <PlaceAutocomplete
        id="origin"
        label="Starting point"
        value={origin}
        selectedPlace={originPlace}
        onChange={onOriginChange}
        onSelect={onOriginPlaceSelect}
        placeholder="Search an address or place"
      />
      <PlaceAutocomplete
        id="destination"
        label="Destination"
        value={destination}
        selectedPlace={destinationPlace}
        onChange={onDestinationChange}
        onSelect={onDestinationPlaceSelect}
        placeholder="Search an address or place"
      />
      <button
        type="submit"
        className="btn btn-primary full-width"
        disabled={loading || !origin.trim() || !destination.trim()}
      >
        {loading ? 'Finding walking routes…' : 'Find Routes'}
      </button>
      <p className="location-message">
        Start typing to see suggestions. Select one for a precise match, or submit text to use its first match; searches go to public OpenStreetMap services.
      </p>
    </form>
  );
}
