'use client';

import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    google: any;
    initMap: () => void;
  }
}

export default function ContactMap() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    const loadGoogleMaps = () => {
      if (window.google && window.google.maps) {
        initializeMap();
        return;
      }

      // Create the script element
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=YOUR_GOOGLE_MAPS_API_KEY&callback=initMap`;
      script.async = true;
      script.defer = true;

      // Define the callback function
      window.initMap = initializeMap;

      document.head.appendChild(script);
    };

    const initializeMap = () => {
      if (!mapRef.current) return;

      // Next Academy coordinates (approximate location in Dokki, Giza)
      const nextAcademyLocation = { lat: 30.0384, lng: 31.2108 };

      const map = new window.google.maps.Map(mapRef.current, {
        zoom: 15,
        center: nextAcademyLocation,
        styles: [
          {
            "featureType": "all",
            "elementType": "geometry",
            "stylers": [{ "color": "#1e1e2e" }]
          },
          {
            "featureType": "all",
            "elementType": "labels.text.fill",
            "stylers": [{ "color": "#ffffff" }]
          },
          {
            "featureType": "all",
            "elementType": "labels.text.stroke",
            "stylers": [{ "color": "#1e1e2e" }]
          },
          {
            "featureType": "road",
            "elementType": "geometry",
            "stylers": [{ "color": "#2d2d44" }]
          },
          {
            "featureType": "water",
            "elementType": "geometry",
            "stylers": [{ "color": "#0f3460" }]
          }
        ]
      });

      // Add marker
      new window.google.maps.Marker({
        position: nextAcademyLocation,
        map: map,
        title: 'Next Academy',
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="20" cy="20" r="18" fill="#06b6d4" stroke="#ffffff" stroke-width="2"/>
              <circle cx="20" cy="20" r="8" fill="#ffffff"/>
            </svg>
          `),
          scaledSize: new window.google.maps.Size(40, 40),
          anchor: new window.google.maps.Point(20, 20)
        }
      });

      // Add info window
      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="color: #1e1e2e; padding: 10px;">
            <h3 style="margin: 0 0 8px 0; font-weight: bold;">Next Academy</h3>
            <p style="margin: 0; font-size: 14px;">10 El Batal Ahmed Abdel Aziz St<br>Dokki, Giza, Egypt</p>
          </div>
        `
      });

      // Show info window on marker click
      const marker = new window.google.maps.Marker({
        position: nextAcademyLocation,
        map: map,
        title: 'Next Academy'
      });

      marker.addListener('click', () => {
        infoWindow.open(map, marker);
      });

      mapInstanceRef.current = map;
    };

    loadGoogleMaps();

    return () => {
      // Cleanup
      if (window.initMap) {
        delete window.initMap;
      }
    };
  }, []);

  // Fallback for when Google Maps is not available
  const openInGoogleMaps = () => {
    const address = encodeURIComponent('10 El Batal Ahmed Abdel Aziz St, Dokki, Giza, Egypt');
    window.open(`https://www.google.com/maps/search/?api=1&query=${address}`, '_blank');
  };

  return (
    <div className="relative">
      <div
        ref={mapRef}
        className="w-full h-96 rounded-xl overflow-hidden bg-gray-800"
        style={{ minHeight: '384px' }}
      />
      
      {/* Fallback overlay - shows when Google Maps fails to load */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/50 to-blue-900/50 rounded-xl flex items-center justify-center backdrop-blur-sm">
        <div className="text-center text-white p-8">
          <div className="w-16 h-16 bg-cyan-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
          </div>
          <h4 className="text-xl font-bold mb-2">Next Academy Location</h4>
          <p className="text-gray-300 mb-4">10 El Batal Ahmed Abdel Aziz St<br />Dokki, Giza, Egypt</p>
          <button
            onClick={openInGoogleMaps}
            className="bg-cyan-500 hover:bg-cyan-600 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Open in Google Maps
          </button>
        </div>
      </div>
    </div>
  );
}