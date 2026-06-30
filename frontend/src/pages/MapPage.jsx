import { useState, useEffect, useCallback } from 'react';
import { GoogleMap, useLoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import { getWishlist } from '../api/wishlist';
import { MapPin, Layers } from 'lucide-react';
import './MapPage.css';

const MAP_LIBS = ['places'];

const MAP_STYLES = {
  Default: [],
  Dark: [
    { elementType: 'geometry',       stylers: [{ color: '#0d0d1f' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#0d0d1f' }] },
    { elementType: 'labels.text.fill',   stylers: [{ color: '#746855' }] },
    { featureType: 'road', elementType: 'geometry',       stylers: [{ color: '#1a1a35' }] },
    { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#212133' }] },
    { featureType: 'water', elementType: 'geometry',      stylers: [{ color: '#051018' }] },
    { featureType: 'poi',  stylers: [{ visibility: 'off' }] },
  ],
  Night: [
    { elementType: 'geometry',        stylers: [{ color: '#242f3e' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
    { elementType: 'labels.text.fill',   stylers: [{ color: '#746855' }] },
    { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#746855' }] },
    { featureType: 'water', elementType: 'geometry',        stylers: [{ color: '#17263c' }] },
  ],
};

const MAP_TYPES = ['roadmap', 'satellite', 'hybrid', 'terrain'];

export default function MapPage() {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_KEY,
    libraries: MAP_LIBS,
  });

  const [items,      setItems]     = useState([]);
  const [selected,   setSelected]  = useState(null);
  const [mapType,    setMapType]   = useState('roadmap');
  const [mapStyle,   setMapStyle]  = useState('Dark');
  const [mapRef,     setMapRef]    = useState(null);
  const [showPanel,  setShowPanel] = useState(false);

  useEffect(() => {
    getWishlist().then(r => setItems(r.data));
  }, []);

  const onLoad = useCallback(map => setMapRef(map), []);

  const flyTo = (item) => {
    if (item.coordinates?.lat && item.coordinates?.lng && mapRef) {
      mapRef.panTo({ lat: item.coordinates.lat, lng: item.coordinates.lng });
      mapRef.setZoom(11);
      setSelected(item);
    }
  };

  const withCoords = items.filter(i => i.coordinates?.lat && i.coordinates?.lng);

  if (!isLoaded) return (
    <div className="map-loading">
      <div className="map-loader">🗺️</div>
      <p>Loading map…</p>
    </div>
  );

  return (
    <div className="map-page">
      <div className="map-header">
        <div>
          <h1>Explore <span className="gradient-text">Your World</span></h1>
          <p>{withCoords.length} destinations pinned on the map</p>
        </div>
        <button className="panel-toggle-btn" onClick={() => setShowPanel(p => !p)}>
          <MapPin size={16} /> Destinations
        </button>
      </div>

      <div className="map-shell">
        {/* Map Controls */}
        <div className="map-controls">
          <div className="control-group">
            <label><Layers size={13} /> Map Type</label>
            <div className="control-btns">
              {MAP_TYPES.map(t => (
                <button key={t} className={mapType === t ? 'active' : ''}
                  onClick={() => setMapType(t)}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div className="control-group">
            <label>Style</label>
            <div className="control-btns">
              {Object.keys(MAP_STYLES).map(s => (
                <button key={s} className={mapStyle === s ? 'active' : ''}
                  onClick={() => setMapStyle(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="map-container">
          <GoogleMap
            mapContainerStyle={{ width: '100%', height: '100%' }}
            zoom={2}
            center={{ lat: 20, lng: 0 }}
            mapTypeId={mapType}
            options={{
              styles: mapStyle !== 'Default' ? MAP_STYLES[mapStyle] : undefined,
              mapTypeControl: false,
              fullscreenControl: false,
              streetViewControl: true,
              zoomControl: true,
            }}
            onLoad={onLoad}
          >
            {withCoords.map(item => (
              <Marker
                key={item._id}
                position={{ lat: item.coordinates.lat, lng: item.coordinates.lng }}
                onClick={() => setSelected(item)}
                icon={{
                  path: window.google.maps.SymbolPath.CIRCLE,
                  scale: 10,
                  fillColor: item.visited ? '#14b8a6' : '#6366f1',
                  fillOpacity: 1,
                  strokeColor: '#fff',
                  strokeWeight: 2,
                }}
              />
            ))}

            {selected && selected.coordinates?.lat && (
              <InfoWindow
                position={{ lat: selected.coordinates.lat, lng: selected.coordinates.lng }}
                onCloseClick={() => setSelected(null)}
              >
                <div className="info-window">
                  {selected.coverImage && <img src={selected.coverImage} alt={selected.title} />}
                  <strong>{selected.title}</strong>
                  <span>{selected.city}, {selected.country}</span>
                  <span className={`info-priority ${selected.priority.toLowerCase()}`}>
                    {selected.priority} Priority
                  </span>
                  {selected.visited && <span className="info-visited">✅ Visited</span>}
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </div>

        {/* Side Panel */}
        {showPanel && (
          <div className="map-side-panel">
            <h3>Pinned Places</h3>
            {withCoords.length === 0 ? (
              <p className="no-pins">Add coordinates to your wishlist items to pin them here.</p>
            ) : (
              <div className="pin-list">
                {withCoords.map(item => (
                  <button key={item._id} className={`pin-item ${selected?._id === item._id ? 'active' : ''}`}
                    onClick={() => flyTo(item)}>
                    <div className={`pin-dot ${item.visited ? 'visited' : ''}`} />
                    <div className="pin-info">
                      <strong>{item.title}</strong>
                      <span>{item.city}, {item.country}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}