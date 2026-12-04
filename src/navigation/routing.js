const geocodingUrl = 'https://photon.komoot.io/api/';
const routingUrl = 'https://valhalla1.openstreetmap.de/route';

const demoFactors = {
  fastest: {
    lighting: 'moderate',
    openBusinesses: 'poor',
    footTraffic: 'moderate',
  },
  'safety-first': {
    lighting: 'good',
    openBusinesses: 'good',
    footTraffic: 'good',
  },
};

function formatPlaceName(properties) {
  const place = properties.name || [properties.housenumber, properties.street].filter(Boolean).join(' ');
  const locality = [properties.city || properties.town || properties.village, properties.state, properties.country]
    .filter(Boolean);
  return [...new Set([place, ...locality].filter(Boolean))].join(', ');
}

export async function searchPlaces(query, signal) {
  const url = new URL(geocodingUrl);
  url.searchParams.set('q', query.trim());
  url.searchParams.set('limit', '5');
  url.searchParams.set('lang', 'en');

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Place lookup failed (${response.status}). Please try again.`);
  }

  const result = await response.json();
  return (result.features || [])
    .filter((feature) => (
      feature.geometry?.coordinates?.length >= 2
      && Number.isFinite(feature.geometry.coordinates[0])
      && Number.isFinite(feature.geometry.coordinates[1])
    ))
    .map((feature, index) => {
      const [longitude, latitude] = feature.geometry.coordinates;
      const { osm_type: osmType, osm_id: osmId } = feature.properties;
      return {
        id: osmType && osmId ? `${osmType}-${osmId}` : `${longitude}-${latitude}-${index}`,
        name: formatPlaceName(feature.properties),
        latitude,
        longitude,
      };
    });
}

export async function geocodePlace(query, signal) {
  const places = await searchPlaces(query, signal);
  if (!places.length) {
    throw new Error(`No matching place found for "${query.trim()}". Try a more specific name or address.`);
  }
  return places[0];
}

function decodePolyline(encodedShape, precision = 1e6) {
  let index = 0;
  let latitude = 0;
  let longitude = 0;
  const coordinates = [];

  function readDelta() {
    let result = 0;
    let shift = 0;
    let byte;

    do {
      if (index >= encodedShape.length) {
        throw new Error('The routing service returned invalid route geometry.');
      }
      byte = encodedShape.charCodeAt(index++) - 63;
      if (byte < 0 || byte > 63) {
        throw new Error('The routing service returned invalid route geometry.');
      }
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);

    return result & 1 ? ~(result >> 1) : result >> 1;
  }

  while (index < encodedShape.length) {
    latitude += readDelta();
    longitude += readDelta();
    coordinates.push([latitude / precision, longitude / precision]);
  }

  return coordinates;
}

export async function findWalkingRoutes(origin, destination, signal) {
  const request = {
    locations: [
      { lat: origin.latitude, lon: origin.longitude, type: 'break' },
      { lat: destination.latitude, lon: destination.longitude, type: 'break' },
    ],
    costing: 'pedestrian',
    units: 'kilometers',
    alternates: 2,
  };
  const url = new URL(routingUrl);
  url.searchParams.set('json', JSON.stringify(request));

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Walking route lookup failed (${response.status}). Please try again.`);
  }

  const result = await response.json();
  if (result.error) {
    throw new Error(result.error.message || result.error);
  }

  const candidates = [
    result.trip,
    ...(result.alternates || []).map((alternate) => alternate.trip),
  ]
    .filter((trip) => (
      trip?.legs?.length
      && trip.legs.every((leg) => typeof leg.shape === 'string')
      && Number.isFinite(trip.summary?.time)
    ))
    .map((trip) => ({
      durationSeconds: trip.summary.time,
      coordinates: trip.legs.flatMap((leg) => decodePolyline(leg.shape)),
    }))
    .filter((route) => route.coordinates.length > 1)
    .sort((first, second) => first.durationSeconds - second.durationSeconds);

  const uniqueRoutes = candidates.filter((route, index) => (
    candidates.findIndex((candidate) => (
      JSON.stringify(candidate.coordinates) === JSON.stringify(route.coordinates)
    )) === index
  ));

  if (!uniqueRoutes.length) {
    throw new Error('No walkable route was found between those places.');
  }

  const requestId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  return uniqueRoutes.slice(0, 2).map((route, index) => {
    const type = index === 0 ? 'fastest' : 'safety-first';
    return {
      id: `${requestId}-${type}`,
      type,
      origin: origin.name,
      destination: destination.name,
      durationMinutes: Math.max(1, Math.round(route.durationSeconds / 60)),
      coordinates: route.coordinates,
      factors: demoFactors[type],
    };
  });
}
