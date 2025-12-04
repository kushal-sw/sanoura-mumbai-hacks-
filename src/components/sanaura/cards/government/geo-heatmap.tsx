
'use client';
import React, { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

// Dynamically import leaflet to ensure it's client-side only
import L from 'leaflet';

const zones = [
  {
    city: 'Delhi',
    coords: [28.6139, 77.2090] as [number, number],
    radius: 200000,
    color: 'red',
    risk: 'Critical',
  },
  {
    city: 'Mumbai',
    coords: [19.0760, 72.8777] as [number, number],
    radius: 150000,
    color: 'orange',
    risk: 'High',
  },
  {
    city: 'Bangalore',
    coords: [12.9716, 77.5946] as [number, number],
    radius: 120000,
    color: 'yellow',
    risk: 'Moderate',
  },
  {
    city: 'Pune',
    coords: [18.5204, 73.8567] as [number, number],
    radius: 100000,
    color: 'orange',
    risk: 'High',
  },
  {
      city: 'Jaipur',
      coords: [26.9124, 75.7873] as [number, number],
      radius: 80000,
      color: 'yellow',
      risk: 'Moderate',
  },
];

function GeoHeatmap() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  const center: [number, number] = [22.5937, 78.9629];

  useEffect(() => {
    if (!mapContainerRef.current) return;
    
    // Prevent re-initialization
    if (!mapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: center,
        zoom: 5,
        scrollWheelZoom: true,
        attributionControl: false,
      });
      mapRef.current = map;

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      }).addTo(map);

      zones.forEach((zone) => {
        L.circle(zone.coords, {
          radius: zone.radius,
          color: zone.color,
          fillColor: zone.color,
          fillOpacity: 0.3,
        })
        .addTo(map)
        .bindTooltip(`
          <div class="font-sans">
            <p class="font-bold">${zone.city}</p>
            <p>${zone.risk} Risk Zone</p>
          </div>
        `);
      });
    }

    return () => {
      // This cleanup is important on component unmount but will not run on every re-render
      // as the map instance check at the top handles that.
      if (mapRef.current) {
        // mapRef.current.remove(); // This can be too aggressive if parent component re-renders but we want to keep map state.
      }
    };
  }, [center]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainerRef} style={{ height: '100%', width: '100%' }} className="bg-background"></div>
      <div className="absolute top-2 right-2 z-[1000] bg-background/70 backdrop-blur-sm p-2 rounded-md text-xs border">
        <h4 className="font-bold mb-1">Risk Legend</h4>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-500/80 border border-red-400"></span>Critical
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-orange-500/80 border border-orange-400"></span>High
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-yellow-500/80 border border-yellow-400"></span>Moderate
        </div>
      </div>
    </div>
  );
}

export default React.memo(GeoHeatmap);
