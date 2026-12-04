import { useEffect } from 'react';
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet';
import { LocateFixed } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

const defaultCenter = [42.3894, -72.5285];
const routeColors = {
  fastest: '#d89b18',
  'safety-first': '#21966f',
};

function FitRouteBounds({ routes }) {
  const map = useMap();

  useEffect(() => {
    const coordinates = routes.flatMap((route) => route.coordinates);
    if (coordinates.length > 1) {
      map.fitBounds(coordinates, { padding: [36, 36], maxZoom: 16 });
    }
  }, [map, routes]);

  return null;
}

function RecenterOnUser({ location }) {
  const map = useMap();

  useEffect(() => {
    if (location) map.flyTo(location, 16, { duration: 0.6 });
  }, [location, map]);

  return null;
}

export default function MapView({
  routes,
  selectedRouteId,
  userLocation,
  onLocate,
  onSelectRoute,
}) {
  const firstRoute = routes[0];
  const orderedRoutes = [...routes].sort(
    (first, second) => Number(first.id === selectedRouteId) - Number(second.id === selectedRouteId),
  );

  return (
    <div className="navigation-map">
      <MapContainer
        center={defaultCenter}
        zoom={15}
        scrollWheelZoom
        className="leaflet-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitRouteBounds routes={routes} />
        <RecenterOnUser location={userLocation} />
        {firstRoute && (
          <>
            <CircleMarker
              center={firstRoute.coordinates[0]}
              radius={8}
              pathOptions={{ color: '#98254f', fillColor: '#b83268', fillOpacity: 1, weight: 3 }}
            >
              <Tooltip>{firstRoute.origin}</Tooltip>
            </CircleMarker>
            <CircleMarker
              center={firstRoute.coordinates[firstRoute.coordinates.length - 1]}
              radius={8}
              pathOptions={{ color: '#98254f', fillColor: '#ffffff', fillOpacity: 1, weight: 3 }}
            >
              <Tooltip>{firstRoute.destination}</Tooltip>
            </CircleMarker>
          </>
        )}
        {orderedRoutes.map((route) => {
          const selected = route.id === selectedRouteId;
          const color = routeColors[route.type];

          return (
            <Polyline
              key={route.id}
              positions={route.coordinates}
              pathOptions={{
                color,
                opacity: selected || !selectedRouteId ? 0.95 : 0.32,
                weight: selected ? 7 : 4,
              }}
              eventHandlers={{ click: () => onSelectRoute(route) }}
            >
              <Tooltip sticky>{route.type === 'safety-first' ? 'Safety-first' : 'Fastest'}</Tooltip>
            </Polyline>
          );
        })}
        {userLocation && (
          <CircleMarker
            center={userLocation}
            radius={9}
            pathOptions={{ color: '#ffffff', fillColor: '#2476e8', fillOpacity: 1, weight: 3 }}
          >
            <Tooltip>You are here</Tooltip>
          </CircleMarker>
        )}
      </MapContainer>
      <button type="button" className="map-locate-button" onClick={onLocate}>
        <LocateFixed size={17} aria-hidden="true" />
        My Location
      </button>
    </div>
  );
}
