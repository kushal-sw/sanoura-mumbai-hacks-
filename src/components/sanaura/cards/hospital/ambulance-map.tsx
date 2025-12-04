
'use client';
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { cn } from '@/lib/utils';
import type { ambulances as AmbulancesType } from '@/lib/data';

// Custom Ambulance Icon SVG string
const ambulanceSvgString = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-truck"><path d="M5 18H3c-1.1 0-2-.9-2-2V9c0-1.1.9-2 2-2h10l4 5v7c0 1.1-.9 2-2 2h-1"/><path d="M7 18h8"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>`;


const createIcon = (svg: string, color: string, size: [number, number] = [36, 36]) => new L.Icon({
    iconUrl: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.replace('stroke="currentColor"', `stroke="${color}"`))}`,
    iconSize: size,
    iconAnchor: [size[0] / 2, size[1] / 2],
    popupAnchor: [0, -size[1]/2]
});

// Custom Pin Icon for Hospital and Emergency
const pinSvgString = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='currentColor' width='32' height='32'><path d='M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5-2.5z'/></svg>`;

const hospitalIcon = createIcon(pinSvgString, '#3b82f6'); // blue-500
const emergencyIcon = createIcon(pinSvgString, '#ef4444'); // red-500

const ambulanceIcons = {
    'en-route': createIcon(ambulanceSvgString, '#f97316'), // orange-500
    'available': createIcon(ambulanceSvgString, '#22c55e'), // green-500
    'at-hospital': createIcon(ambulanceSvgString, '#0ea5e9') // sky-500
};

type Ambulance = (typeof AmbulancesType)[0];

type AmbulanceMapProps = {
    ambulances: Ambulance[];
    hospitalLocation: [number, number];
    emergencyLocation: [number, number];
};

function AmbulanceMap({ ambulances, hospitalLocation, emergencyLocation }: AmbulanceMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);

  useEffect(() => {
    if (mapContainerRef.current) {
        // If a map instance already exists, remove it BEFORE creating a new one.
        if (mapRef.current) {
            mapRef.current.remove();
            mapRef.current = null;
        }

        const map = L.map(mapContainerRef.current, {
            center: hospitalLocation,
            zoom: 14,
            scrollWheelZoom: true,
        });
        mapRef.current = map;

        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        }).addTo(map);

        // Hospital Marker
        L.marker(hospitalLocation, { icon: hospitalIcon })
            .addTo(map)
            .bindPopup(`<div class="font-sans"><h4 class="font-bold text-base">Manipal Hospital</h4><p>Main Location</p></div>`);

        // Emergency Marker
        L.marker(emergencyLocation, { icon: emergencyIcon })
            .addTo(map)
            .bindPopup(`<div class="font-sans"><h4 class="font-bold text-base text-red-500">Emergency Scene</h4><p>Cardiac Arrest Reported</p></div>`);

        // Cleanup function to run when the component unmounts
        return () => {
          if (mapRef.current) {
            mapRef.current.remove();
            mapRef.current = null;
          }
        };
    }
  }, []); // Empty dependency array ensures this runs only once on mount

  useEffect(() => {
    // This effect runs whenever the ambulance data changes to update markers
    if (mapRef.current) {
        // Clear previous ambulance markers
        markersRef.current.forEach(marker => marker.remove());
        markersRef.current = [];

        // Add/Update ambulance markers
        ambulances.forEach(ambulance => {
             const popupContent = `
                <div class="font-sans">
                  <h4 class="font-bold text-base">${ambulance.id}</h4>
                  <p>Status: <span class="font-semibold capitalize ${
                    ambulance.status === 'en-route' ? 'text-orange-500' :
                    ambulance.status === 'available' ? 'text-green-500' :
                    'text-sky-500'
                  }">${ambulance.status.replace('-', ' ')}</span></p>
                  ${ambulance.status === 'en-route' ? `<p>ETA: ${ambulance.eta} min</p>` : ''}
                  <p>Fuel: ${ambulance.fuel}%</p>
                </div>
            `;
            const marker = L.marker(ambulance.coordinates, { icon: ambulanceIcons[ambulance.status] })
                .addTo(mapRef.current!)
                .bindPopup(popupContent);
            markersRef.current.push(marker);
        });
    }
  }, [ambulances]); // This effect depends only on ambulance data

  return <div ref={mapContainerRef} style={{ height: '100%', width: '100%' }} />;
}

export default React.memo(AmbulanceMap);
