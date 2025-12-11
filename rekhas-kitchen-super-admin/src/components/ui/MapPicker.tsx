'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { MapPin, Search, Crosshair } from 'lucide-react';

// Extend Window interface for Google Maps
declare global {
  interface Window {
    google?: {
      maps: any;
    };
    __GOOGLE_MAPS_CALLBACK__?: () => void;
    __GOOGLE_MAPS_LOADING__?: Promise<void>;
  }
}

interface MapPickerProps {
  lat: number;
  lng: number;
  onLocationChange: (lat: number, lng: number) => void;
  height?: string;
}

// Use window-level state to survive HMR and prevent duplicate loads
function loadGoogleMapsScript(apiKey: string): Promise<void> {
  // If already loaded, resolve immediately
  if (window.google?.maps) {
    return Promise.resolve();
  }

  // If already loading, return the existing promise
  if (window.__GOOGLE_MAPS_LOADING__) {
    return window.__GOOGLE_MAPS_LOADING__;
  }

  // Check if script tag already exists (from previous load attempt)
  const existingScript = document.querySelector('script[src*="maps.googleapis.com/maps/api/js"]');
  if (existingScript) {
    // Script exists - wait for it to load
    window.__GOOGLE_MAPS_LOADING__ = new Promise((resolve, reject) => {
      const checkLoaded = () => {
        if (window.google?.maps) {
          resolve();
        } else {
          setTimeout(checkLoaded, 100);
        }
      };
      checkLoaded();
      // Timeout after 10 seconds
      setTimeout(() => reject(new Error('Google Maps load timeout')), 10000);
    });
    return window.__GOOGLE_MAPS_LOADING__;
  }

  // Create new loading promise
  window.__GOOGLE_MAPS_LOADING__ = new Promise((resolve, reject) => {
    const callbackName = '__GOOGLE_MAPS_CALLBACK__';
    
    // Set up callback
    window[callbackName] = () => {
      delete window[callbackName];
      resolve();
    };

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&callback=${callbackName}`;
    script.async = true;
    script.defer = true;
    
    script.onerror = () => {
      delete window.__GOOGLE_MAPS_LOADING__;
      delete window[callbackName];
      reject(new Error('Failed to load Google Maps'));
    };
    
    document.head.appendChild(script);
  });

  return window.__GOOGLE_MAPS_LOADING__;
}

export default function MapPicker({ lat, lng, onLocationChange, height = '300px' }: MapPickerProps) {
  const [map, setMap] = useState<any>(null);
  const [marker, setMarker] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);

  // Load Google Maps script
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey || apiKey === 'your_google_maps_api_key_here') {
      setError('Google Maps API key not configured');
      return;
    }

    loadGoogleMapsScript(apiKey)
      .then(() => setIsLoaded(true))
      .catch(() => setError('Failed to load Google Maps'));
  }, []);

  // Initialize map
  useEffect(() => {
    if (!isLoaded || error || !mapRef.current || !window.google?.maps || initializedRef.current) return;
    
    initializedRef.current = true;

    const initialLat = lat || 12.9716;
    const initialLng = lng || 77.5946;

    const mapInstance = new window.google.maps.Map(mapRef.current, {
      center: { lat: initialLat, lng: initialLng },
      zoom: 15,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
    });

    const markerInstance = new window.google.maps.Marker({
      position: { lat: initialLat, lng: initialLng },
      map: mapInstance,
      draggable: true,
    });

    markerInstance.addListener('dragend', () => {
      const position = markerInstance.getPosition();
      if (position) {
        onLocationChange(position.lat(), position.lng());
      }
    });

    mapInstance.addListener('click', (e: any) => {
      if (e.latLng) {
        markerInstance.setPosition(e.latLng);
        onLocationChange(e.latLng.lat(), e.latLng.lng());
      }
    });

    setMap(mapInstance);
    setMarker(markerInstance);
  }, [isLoaded, error]);

  // Update marker when props change
  useEffect(() => {
    if (marker && map && lat && lng && window.google?.maps) {
      const pos = new window.google.maps.LatLng(lat, lng);
      marker.setPosition(pos);
      map.panTo(pos);
    }
  }, [lat, lng, marker, map]);

  const handleSearch = useCallback(() => {
    if (!map || !searchQuery.trim() || !window.google?.maps) return;

    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ address: searchQuery }, (results: any, status: string) => {
      if (status === 'OK' && results?.[0]) {
        const location = results[0].geometry.location;
        map.setCenter(location);
        marker?.setPosition(location);
        onLocationChange(location.lat(), location.lng());
      } else {
        alert('Location not found');
      }
    });
  }, [map, marker, searchQuery, onLocationChange]);

  const handleCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      alert('Geolocation not supported');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!window.google?.maps) return;
        const { latitude, longitude } = position.coords;
        const pos = new window.google.maps.LatLng(latitude, longitude);
        map?.setCenter(pos);
        marker?.setPosition(pos);
        onLocationChange(latitude, longitude);
      },
      () => alert('Unable to get location')
    );
  }, [map, marker, onLocationChange]);

  // Fallback UI when no API key or error
  if (error) {
    return (
      <div className="border border-amber-200 rounded-xl p-4 bg-amber-50" style={{ minHeight: height }}>
        <label className="block text-sm font-medium text-stone-700 mb-3">Location Coordinates</label>
        <p className="text-xs text-stone-500 mb-3">{error}</p>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-stone-500 mb-1">Latitude</label>
            <input
              type="number"
              step="any"
              value={lat || ''}
              onChange={(e) => onLocationChange(parseFloat(e.target.value) || 0, lng)}
              className="w-full border border-amber-200 rounded-lg px-3 py-2 text-sm"
              placeholder="12.9716"
            />
          </div>
          <div>
            <label className="block text-xs text-stone-500 mb-1">Longitude</label>
            <input
              type="number"
              step="any"
              value={lng || ''}
              onChange={(e) => onLocationChange(lat, parseFloat(e.target.value) || 0)}
              className="w-full border border-amber-200 rounded-lg px-3 py-2 text-sm"
              placeholder="77.5946"
            />
          </div>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="border border-amber-200 rounded-xl flex items-center justify-center bg-amber-50" style={{ height }}>
        <div className="w-6 h-6 border-2 border-amber-200 border-t-amber-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-stone-700">Location on Map</label>
      
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={16} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleSearch())}
            placeholder="Search location..."
            className="w-full pl-9 pr-3 py-2 border border-amber-200 rounded-lg text-sm"
          />
        </div>
        <button type="button" onClick={handleSearch} className="px-3 py-2 bg-amber-100 text-amber-700 rounded-lg text-sm hover:bg-amber-200">
          Search
        </button>
        <button type="button" onClick={handleCurrentLocation} className="p-2 bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200" title="Current location">
          <Crosshair size={18} />
        </button>
      </div>

      <div ref={mapRef} className="rounded-xl overflow-hidden border border-amber-200" style={{ height }} />

      <div className="flex items-center justify-between text-xs text-stone-500 px-1">
        <span><MapPin size={12} className="inline mr-1" />Click map or drag marker</span>
        <span className="font-mono">{lat?.toFixed(6) || '0'}, {lng?.toFixed(6) || '0'}</span>
      </div>
    </div>
  );
}
