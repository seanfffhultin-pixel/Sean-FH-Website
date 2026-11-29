import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { geoDistance, geoGraticule10, geoInterpolate, geoMercator, geoPath } from "d3-geo";
import { AIRPORTS, flights } from "../data/flights";
import reviews from "../data/reviews";
import CommentsSection from "../components/CommentsSection";
import { getPublicAirports, getPublicFlights } from "../data/siteEditorApi";
import "./FlightLog.css";

const AIRLINE_LOGOS = {
  "Air Berlin": "/assets/Air_Berlin_Logo.svg.png",
  "Air China": "/assets/Air_China_Logo.svg",
  AirAsia: "/assets/AirAsia-Logo-2009.png",
  "American Airlines": "/assets/american-airlines-logo.webp",
  "Bangkok Airways": "/assets/Bangkok_Airways_Logo.svg.png",
  "British Airways": "/assets/British-Airways-Logo.png",
  "Brussels Airlines": "/assets/Brussels_airlines_logo_2021.webp",
  "Cathay Pacific": "/assets/Cathay-Pacific-Logo.png",
  EasyJet: "/assets/EasyJet_logo.svg.png",
  "Ethiopian Airlines": "/assets/Ethiopian_Airlines_Logo.svg.png",
  Egyptair: "/assets/9008ffa0ee183844559da1714a7d585ff0a8b4c1.png",
  Etihad: "/assets/Etihad-airways-logo.svg.png",
  FlyBe: "/assets/Flybe copy.svg.png",
  FlySafair: "/assets/FlySafair_Logo_Transparent_Background.png",
  IndiGo: "/assets/IndiGo_Airlines_logo.svg.png",
  Lufthansa: "/assets/Lufthansa-Logo.png",
  "Nok Air": "/assets/Nok_Air_Logo_og.png",
  Norwegian: "/assets/Norwegian_Logo_2024.svg.png",
  Qantas: "/assets/Qantas-Logo.png",
  "Qatar Airways": "/assets/Qatar-Airways-Logo.png",
  "Royal Jordanian": "/assets/oneworld-alliance-royal-jordanian-logo.webp",
  Rwandair: "/assets/RwandAir_Logotype.png",
  Ryanair: "/assets/FR copy.png",
  SAS: "/assets/Scandinavian_Airlines-Logo.wine.png",
  SWISS: "/assets/Swiss-International-Air-Lines-logo.png",
  Saudia: "/assets/Logo-Saudia-.avif",
  Scoot: "/assets/Scoot_logo.svg.png",
  "Shenzhen Airlines": "/assets/Shenzhen-Airlines-Logo.jpg",
  "Singapore Airlines": "/assets/Singapore-Airlines-Logo.png",
  "Sri Lankan": "/assets/Srilankan-Airlines-logo.jpg",
  "TAP Air Portugal": "/assets/871-8713543_tap-air-portugal-has-agreed-to-offer-a.png",
  "Thai Airways": "/assets/Thai_Airways_logo.svg.png",
  "Turkish Airlines": "/assets/Turkish_Airlines_logo_2019_compact.svg.png",
  "United Airlines": "/assets/United-logo.jpg",
  "US Airways": "/assets/us-airways-3-logo-png-transparent.png",
  "Vietnam Airlines": "/assets/vietnam_airlines_new_logo.jpg",
  "Pacific Airlines": "/assets/Logo1-1.png",
};

// The bundled world-atlas file is Natural Earth's 1:50m country topology.
function topologyToGeoJSON(topology) {
  const { scale, translate } = topology.transform;
  const decodedArcs = topology.arcs.map((arc) => {
    let x = 0;
    let y = 0;
    return arc.map(([dx, dy]) => {
      x += dx;
      y += dy;
      return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
    });
  });
  const joinArcs = (references) => references.reduce((points, reference) => {
    const arc = decodedArcs[reference < 0 ? ~reference : reference];
    const orderedArc = reference < 0 ? [...arc].reverse() : arc;
    return points.concat(points.length ? orderedArc.slice(1) : orderedArc);
  }, []);
  const convertGeometry = (geometry) => {
    if (geometry.type === "Polygon") {
      return { type: "Polygon", coordinates: geometry.arcs.map(joinArcs) };
    }
    if (geometry.type === "MultiPolygon") {
      return { type: "MultiPolygon", coordinates: geometry.arcs.map((polygon) => polygon.map(joinArcs)) };
    }
    return null;
  };
  const countries = topology.objects.countries.geometries.map((geometry) => ({
    type: "Feature",
    properties: geometry.properties || {},
    geometry: convertGeometry(geometry),
  })).filter((feature) => feature.geometry);
  return { type: "FeatureCollection", features: countries };
}

const formatDistance = (from, to, airportData = AIRPORTS) => {
  const a = airportData[from]?.coordinates;
  const b = airportData[to]?.coordinates;
  if (!a || !b) return null;
  return Math.round(geoDistance(a, b) * 6371).toLocaleString();
};

const flightKey = (flight) => [flight.date, flight.from, flight.to, flight.flight, flight.registration].join("-");
const MAP_SCALE = 158;
const WORLD_REPEAT_WIDTH = 2 * Math.PI * MAP_SCALE;
const SATELLITE_TILE_LEVEL = 2;
const SATELLITE_TILE_COUNT = 2 ** SATELLITE_TILE_LEVEL;
const SATELLITE_TILE_SIZE = WORLD_REPEAT_WIDTH / SATELLITE_TILE_COUNT;
const SATELLITE_WORLD_LEFT = 500 - WORLD_REPEAT_WIDTH / 2;
const SATELLITE_CENTRE_LATITUDE = 15;
const satelliteCentreY = (() => {
  const sinLatitude = Math.sin((SATELLITE_CENTRE_LATITUDE * Math.PI) / 180);
  return 0.5 - Math.log((1 + sinLatitude) / (1 - sinLatitude)) / (4 * Math.PI);
})();
const SATELLITE_WORLD_TOP = 250 - satelliteCentreY * WORLD_REPEAT_WIDTH;
const satelliteTileUrl = (row, column) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${SATELLITE_TILE_LEVEL}/${row}/${column}`;
const wrapWorldX = (x, zoom = 1) => {
  const period = WORLD_REPEAT_WIDTH * zoom;
  return ((x + period / 2) % period + period) % period - period / 2;
};

function getFlightReview(flight) {
  if (!flight.flight || flight.flight === "-") return null;
  const flightDate = new Date(`${flight.date}T12:00:00`);
  const month = flightDate.toLocaleString("en-GB", { month: "long" });
  const year = String(flightDate.getFullYear());
  return reviews.find((review) => {
    const reviewDate = review.date?.split(" ");
    const reviewFlightNumbers = review.route?.match(/\b[A-Z0-9]{2,3}\d{1,4}\b/g) || [];
    const reviewRouteCodes = review.route?.match(/\b[A-Z]{3}\b/g) || [];
    return reviewDate?.[0] === month
      && reviewDate?.[1] === year
      && reviewFlightNumbers.includes(flight.flight)
      && reviewRouteCodes.includes(flight.from)
      && reviewRouteCodes.includes(flight.to);
  }) || null;
}

function RouteMap({ visibleFlights, airports }) {
  const [world, setWorld] = useState(null);
  const [mapError, setMapError] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState([0, 0]);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredAirport, setHoveredAirport] = useState(null);
  const dragStart = useRef(null);
  const panRef = useRef(pan);
  const projection = useMemo(() => geoMercator().scale(MAP_SCALE).translate([500, 250]).center([0, 15]), []);
  const path = useMemo(() => geoPath(projection), [projection]);
  const routePaths = useMemo(() => {
    const groups = new Map();
    visibleFlights.forEach((flight) => {
      const [fromCode, toCode] = [flight.from, flight.to].sort();
      const key = `${fromCode}-${toCode}`;
      const group = groups.get(key) || { key, fromCode, toCode, count: 0 };
      group.count += 1;
      groups.set(key, group);
    });
    return Array.from(groups.values()).flatMap((route) => {
      const from = airports[route.fromCode]?.coordinates;
      const to = airports[route.toCode]?.coordinates;
      if (!from || !to) return [];
      const interpolate = geoInterpolate(from, to);
      const coordinates = Array.from({ length: 61 }, (_, pointIndex) => interpolate(pointIndex / 60));
      const color = route.count >= 4 ? "#f06a5f" : route.count >= 2 ? "#ffad62" : "#f1df9c";
      return [{ ...route, d: path({ type: "LineString", coordinates }), color }];
    });
  }, [visibleFlights, path, airports]);
  const countryShapes = useMemo(() => world?.features.map((country, index) => <path key={country.id || index} d={path(country)} fill="none" stroke="#fff" strokeOpacity=".38" strokeWidth=".55" />), [world, path]);
  const graticule = useMemo(() => path(geoGraticule10()), [path]);
  const showAirport = useCallback((event, code) => {
    const markerRect = event.currentTarget.getBoundingClientRect();
    const mapRect = event.currentTarget.closest(".flight-map-wrap").getBoundingClientRect();
    const airport = airports[code];
    setHoveredAirport({
      code,
      name: airport.name,
      city: airport.city,
      x: Math.max(112, Math.min(mapRect.width - 112, markerRect.left + markerRect.width / 2 - mapRect.left)),
      y: Math.max(62, markerRect.top + markerRect.height / 2 - mapRect.top - 12),
    });
  }, [airports]);
  const markerScale = Math.max(0.58, 1 / Math.sqrt(zoom));
  const airportMarkers = useMemo(() => Array.from(new Set(visibleFlights.flatMap((flight) => [flight.from, flight.to]))).flatMap((code) => {
    const airport = airports[code];
    if (!airport) return [];
    const point = projection(airport.coordinates);
    return [<g className="airport-marker" key={code} transform={`translate(${point[0]},${point[1]})`} tabIndex="0" role="img" aria-label={`${airport.name} (${code})`} onPointerEnter={(event) => showAirport(event, code)} onPointerLeave={() => setHoveredAirport(null)} onFocus={(event) => showAirport(event, code)} onBlur={() => setHoveredAirport(null)}>
      <title>{`${airport.name} (${code})`}</title>
      <circle className="airport-marker-hit-area" r="8" />
      <circle className="airport-marker-dot" r={2.25 * markerScale} />
    </g>];
  }), [visibleFlights, projection, showAirport, markerScale, airports]);
  const moveMap = (dx, dy) => {
    const nextPan = [wrapWorldX(panRef.current[0] + dx, zoom), panRef.current[1] + dy];
    panRef.current = nextPan;
    setPan(nextPan);
  };

  useEffect(() => {
    const wrappedX = wrapWorldX(panRef.current[0], zoom);
    if (wrappedX !== panRef.current[0]) {
      const nextPan = [wrappedX, panRef.current[1]];
      panRef.current = nextPan;
      setPan(nextPan);
    }
  }, [zoom]);

  useEffect(() => {
    fetch(`${process.env.PUBLIC_URL}/data/countries-50m.json`)
      .then((response) => {
        if (!response.ok) throw new Error("World map data could not be loaded");
        return response.json();
      })
      .then((topology) => setWorld(topologyToGeoJSON(topology)))
      .catch(() => setMapError(true));
  }, []);

  return (
    <div className="flight-map-wrap" onWheel={(event) => {
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        setZoom((current) => Math.min(5, Math.max(1, current + (event.deltaY < 0 ? 0.2 : -0.2))));
      }
    }}>
      <svg className={`flight-map${isDragging ? " is-dragging" : ""}`} viewBox="0 0 1000 500" width="1000" height="500" role="img" aria-label="Map of flight routes. Drag to move around; use the controls to zoom and pan." onPointerDown={(event) => {
        if (event.button !== 0) return;
        dragStart.current = { x: event.clientX, y: event.clientY, pan: panRef.current };
        setIsDragging(true);
        event.currentTarget.setPointerCapture(event.pointerId);
      }} onPointerMove={(event) => {
        if (!dragStart.current) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        const dx = ((event.clientX - dragStart.current.x) / bounds.width) * 1000;
        const dy = ((event.clientY - dragStart.current.y) / bounds.height) * 500;
        const nextPan = [wrapWorldX(dragStart.current.pan[0] + dx, zoom), dragStart.current.pan[1] + dy];
        panRef.current = nextPan;
        dragStart.current = { x: event.clientX, y: event.clientY, pan: nextPan };
        event.currentTarget.querySelector(".flight-map-layer")?.setAttribute("transform", `translate(${500 + nextPan[0]} ${250 + nextPan[1]}) scale(${zoom}) translate(-500 -250)`);
      }} onPointerUp={(event) => {
        dragStart.current = null;
        setPan(panRef.current);
        setIsDragging(false);
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
      }} onPointerCancel={() => { dragStart.current = null; setIsDragging(false); }}>
        <rect width="1000" height="500" fill="#f3f1eb" />
        <g className="flight-map-layer" transform={`translate(${500 + pan[0]} ${250 + pan[1]}) scale(${zoom}) translate(-500 -250)`}>
        {[-WORLD_REPEAT_WIDTH, 0, WORLD_REPEAT_WIDTH].map((worldOffset) => (
          <g key={worldOffset} transform={`translate(${worldOffset} 0)`}>
            <g className="flight-map-satellite" style={{ filter: "saturate(.32) brightness(.78)" }} aria-hidden="true">
              {Array.from({ length: SATELLITE_TILE_COUNT }, (_, row) => Array.from({ length: SATELLITE_TILE_COUNT }, (_, column) => (
                <image
                  key={`${row}-${column}`}
                  href={satelliteTileUrl(row, column)}
                  x={SATELLITE_WORLD_LEFT + column * SATELLITE_TILE_SIZE}
                  y={SATELLITE_WORLD_TOP + row * SATELLITE_TILE_SIZE}
                  width={SATELLITE_TILE_SIZE}
                  height={SATELLITE_TILE_SIZE}
                  preserveAspectRatio="none"
                />
              )))}
            </g>
            <path d={graticule} fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth=".5" />
            {countryShapes}
            {routePaths.map((route) => <g className="flight-route-group" key={route.key}>
              <title>{`${route.fromCode} ↔ ${route.toCode} · flown ${route.count} ${route.count === 1 ? "time" : "times"}`}</title>
              <path className="flight-route-halo" d={route.d} />
              <path className="flight-route-line" d={route.d} style={{ stroke: route.color, strokeWidth: (route.count >= 4 ? 1.8 : route.count >= 2 ? 1.4 : 1) * (zoom > 1 ? 1.05 : 1), strokeOpacity: route.count >= 4 ? ".96" : ".9" }} />
            </g>)}
            {airportMarkers}
          </g>
        ))}
        </g>
        {!world && <text x="500" y="250" textAnchor="middle" fill="#666b78" fontSize="15">{mapError ? "Map data could not be loaded" : "Loading map…"}</text>}
        {world && visibleFlights.length === 0 && <text x="500" y="260" textAnchor="middle" fill="#666b78" fontSize="15">Your routes will appear here</text>}
      </svg>
      {hoveredAirport && <div className="airport-map-tooltip" style={{ left: hoveredAirport.x, top: hoveredAirport.y }} role="status">
        <strong>{hoveredAirport.name}</strong><span>{hoveredAirport.city} · {hoveredAirport.code}</span>
      </div>}
      <div className="map-zoom-controls" aria-label="Map zoom controls">
        <div className="map-pan-controls" aria-label="Pan map">
          <span />
          <button type="button" className="btn map-control-button" aria-label="Pan up" onClick={() => moveMap(0, 70)}>↑</button>
          <span />
          <button type="button" className="btn map-control-button" aria-label="Pan left" onClick={() => moveMap(70, 0)}>←</button>
          <button type="button" className="btn map-control-button" aria-label="Pan down" onClick={() => moveMap(0, -70)}>↓</button>
          <button type="button" className="btn map-control-button" aria-label="Pan right" onClick={() => moveMap(-70, 0)}>→</button>
        </div>
        <button type="button" className="btn map-control-button" aria-label="Zoom in" onClick={() => setZoom((current) => Math.min(5, current + 0.3))}>+</button>
        <button type="button" className="btn map-control-button" aria-label="Zoom out" onClick={() => setZoom((current) => Math.max(1, current - 0.3))}>−</button>
        <button type="button" aria-label="Reset map view" onClick={() => { panRef.current = [0, 0]; setZoom(1); setPan([0, 0]); }} className="btn map-control-button map-reset">Reset</button>
      </div>
      <div className="map-caption">
        <span className="map-legend-title">Flights between airports:</span>
        <span className="map-legend-item"><i className="map-legend-dot map-legend-dot--once" />1</span>
        <span className="map-legend-item"><i className="map-legend-dot map-legend-dot--twice" />2–3</span>
        <span className="map-legend-item"><i className="map-legend-dot map-legend-dot--often" />4+</span>
        <span className="map-legend-note">times · Great-circle routes</span>
        <span className="map-imagery-attribution">Imagery: Esri, Maxar, Earthstar Geographics, and the GIS User Community</span>
      </div>
    </div>
  );
}

export default function FlightLog() {
  const [flightData, setFlightData] = useState(flights);
  const [airportData, setAirportData] = useState(AIRPORTS);
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("all");
  const [selectedVideoId, setSelectedVideoId] = useState(null);
  useEffect(() => {
    let active = true;
    Promise.all([getPublicFlights(), getPublicAirports()]).then(([remoteFlights, remoteAirports]) => {
      if (!active) return;
      if (remoteFlights?.length) {
        // Supabase is the source for the published flight list, but retain
        // optional video links added to bundled flight data when its row has
        // not yet been updated in the editor.
        const bundledFlightsByKey = new Map(flights.map((flight) => [flightKey(flight), flight]));
        setFlightData(remoteFlights.map((flight) => ({
          ...flight,
          videoID: flight.videoID || bundledFlightsByKey.get(flightKey(flight))?.videoID || "",
        })));
      }
      if (remoteAirports?.length) setAirportData((current) => ({ ...current, ...Object.fromEntries(remoteAirports.map((airport) => [airport.code, { name: airport.name, city: airport.city, coordinates: [Number(airport.longitude), Number(airport.latitude)] }])) }));
    });
    return () => { active = false; };
  }, []);
  const years = useMemo(() => [...new Set(flightData.map((flight) => flight.date?.slice(0, 4)).filter(Boolean))].sort().reverse(), [flightData]);
  const visibleFlights = useMemo(() => flightData.filter((flight) => {
    const matchesYear = year === "all" || flight.date?.startsWith(year);
    const search = `${flight.from} ${flight.to} ${flight.airline || ""} ${flight.flight || ""} ${airportData[flight.from]?.city || ""} ${airportData[flight.to]?.city || ""}`.toLowerCase();
    return matchesYear && search.includes(query.toLowerCase());
  }).sort((a, b) => (b.date || "").localeCompare(a.date || "")), [query, year, flightData, airportData]);
  const airportsVisited = new Set(flightData.flatMap(({ from, to }) => [from, to])).size;
  const totalDistance = flightData.reduce((sum, flight) => sum + (Number(formatDistance(flight.from, flight.to, airportData)?.replaceAll(",", "")) || 0), 0);
  const airlines = new Set(flightData.map((flight) => flight.airline).filter(Boolean)).size;

  return (
    <main className="flight-log-page">
      <header className="flight-log-heading">
        <h1 className="page-title">My Flight Log</h1>
        <p>A record of the routes, airlines and aircraft from my travels. Not all are featured.</p>
      </header>

      <section className="flight-stats" aria-label="Flight statistics">
        <article><strong>{flightData.length}</strong><small>Flights taken</small></article>
        <article><strong>{totalDistance.toLocaleString()}<em> km</em></strong><small>Distance travelled</small></article>
        <article><strong>{airportsVisited}</strong><small>Airports visited</small></article>
        <article><strong>{airlines}</strong><small>Airlines flown</small></article>
      </section>

      <section className="flight-map-section">
        <div className="section-heading"><h2>Routes around the world</h2><span className="map-count">{flightData.length} {flightData.length === 1 ? "route" : "routes"}</span></div>
        <RouteMap visibleFlights={visibleFlights} airports={airportData} />
      </section>

      <section className="flight-list-section">
        <div className="section-heading flight-list-heading"><h2>All flights</h2><div className="flight-filters"><label className="flight-search"><span>⌕</span><input aria-label="Search flights" placeholder="Search flights" value={query} onChange={(event) => setQuery(event.target.value)} /></label><select aria-label="Filter by year" value={year} onChange={(event) => setYear(event.target.value)}><option value="all">All years</option>{years.map((item) => <option key={item}>{item}</option>)}</select></div></div>
        <div className="flight-table-wrap"><table className="flight-table"><thead><tr><th>Date</th><th>Route</th><th>Airline / flight</th><th>Aircraft</th><th>Registration</th><th>Distance</th></tr></thead><tbody>
          {visibleFlights.map((flight) => <tr key={flightKey(flight)}>
            <td>{flight.date ? new Date(`${flight.date}T12:00:00`).toLocaleDateString("en-GB", { month: "long", year: "numeric" }) : "—"}</td>
            <td><div className="route-cell"><span>{flight.from}</span><i>→</i><span>{flight.to}</span><small>{airportData[flight.from]?.city || flight.from} to {airportData[flight.to]?.city || flight.to}</small></div></td>
            <td><div className="flight-airline-cell">
              {AIRLINE_LOGOS[flight.airline] && <img className="flight-airline-logo" src={AIRLINE_LOGOS[flight.airline]} alt={`${flight.airline} logo`} loading="lazy" />}
              <div className="flight-airline-info"><span>{flight.airline || "—"}</span><small className="table-subline">{flight.flight || ""}</small></div>
            </div>
              {(() => {
                const review = getFlightReview(flight);
                const videoID = flight.videoID || review?.videoID;
                if (!review?.slug && !videoID) return null;
                return <div className="flight-resource-links">
                  {review?.slug && <Link className="flight-resource-link" to={`/review-pages/${review.slug}`} aria-label={`Read the review for ${flight.flight}, ${flight.from} to ${flight.to}`} title={review.route}>Review</Link>}
                  {videoID && <button type="button" className="flight-resource-link" onClick={() => setSelectedVideoId(videoID)} aria-label={`Watch the video for ${flight.flight}, ${flight.from} to ${flight.to}`} title={review?.route || `${flight.airline} ${flight.flight}`}>Video ▶</button>}
                </div>;
              })()}
            </td>
            <td>{flight.aircraft || "—"}</td><td>{flight.registration || "—"}</td><td>{formatDistance(flight.from, flight.to, airportData) ? `${formatDistance(flight.from, flight.to, airportData)} km` : "—"}</td>
          </tr>)}
        </tbody></table>
        {visibleFlights.length === 0 && <div className="flight-empty"><span>✈</span><h3>{flightData.length ? "No flights match your search" : "Your log starts here"}</h3><p>{flightData.length ? "Try another search or choose a different year." : <>Add your flights in the private site editor and they’ll show up here, complete with route lines and trip stats.</>}</p></div>}
        </div>
        {flightData.length > 0 && <p className="flight-total">Showing {visibleFlights.length} of {flightData.length} flights</p>}
      </section>
      <CommentsSection context="flight-log" title="Flight log comments" />
      {selectedVideoId && (
        <div className="featured-modal home-video-modal" role="dialog" aria-modal="true" aria-label="Flight video player" onClick={() => setSelectedVideoId(null)}>
          <div className="featured-modal-content" onClick={(event) => event.stopPropagation()}>
            <iframe
              width="100%"
              height="500px"
              src={`https://www.youtube.com/embed/${selectedVideoId}`}
              title="Flight review video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </main>
  );
}
