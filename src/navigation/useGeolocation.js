import { useCallback, useEffect, useState } from 'react';

const errorMessages = {
  1: 'Location permission was denied. You can still use the predefined routes.',
  2: 'Your location is unavailable right now. You can still use the predefined routes.',
  3: 'Finding your location timed out. Please try again.',
};

export default function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [watching, setWatching] = useState(false);

  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setError('Location is not supported by this browser. You can still use the predefined routes.');
      setLoading(false);
      return;
    }

    setError(null);
    setLoading(true);
    setWatching(true);
  }, []);

  useEffect(() => {
    if (!watching) return undefined;

    if (!navigator.geolocation) {
      setError('Location is not supported by this browser. You can still use the predefined routes.');
      setLoading(false);
      return undefined;
    }

    const watchId = navigator.geolocation.watchPosition(
      ({ coords }) => {
        setLocation([coords.latitude, coords.longitude]);
        setError(null);
        setLoading(false);
      },
      (geolocationError) => {
        setError(errorMessages[geolocationError.code] || 'Unable to determine your location. You can still use the predefined routes.');
        setLoading(false);
        if (geolocationError.code === 1) setWatching(false);
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 },
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [watching]);

  return { location, loading, error, requestLocation };
}
