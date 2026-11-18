import { useEffect, useRef } from 'react';
import L from 'leaflet';

interface MarkerData {
    id: number | string;
    latitude: number;
    longitude: number;
    title: string;
    description?: string;
    badge?: string;
    isUser?: boolean;
}

interface PetaLeafletProps {
    center?: [number, number];
    zoom?: number;
    markers?: MarkerData[];
    onPilihTitik?: (lat: number, lng: number) => void;
    allowPickLocation?: boolean;
    className?: string;
}

export default function PetaLeaflet({
    center = [-6.2297, 106.8584],
    zoom = 13,
    markers = [],
    onPilihTitik,
    allowPickLocation = false,
    className = 'h-72 w-full rounded-2xl overflow-hidden',
}: PetaLeafletProps) {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstance = useRef<L.Map | null>(null);
    const markersGroup = useRef<L.LayerGroup | null>(null);

    useEffect(() => {
        if (!mapRef.current) return;

        // Inisialisasi peta Leaflet jika belum ada
        if (!mapInstance.current) {
            const map = L.map(mapRef.current, {
                center,
                zoom,
                scrollWheelZoom: false,
            });

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors',
                maxZoom: 19,
            }).addTo(map);

            const group = L.layerGroup().addTo(map);
            markersGroup.current = group;
            mapInstance.current = map;

            if (allowPickLocation && onPilihTitik) {
                map.on('click', (e: L.LeafletMouseEvent) => {
                    const { lat, lng } = e.latlng;
                    onPilihTitik(roundCoord(lat), roundCoord(lng));
                });
            }
        }

        return () => {
            if (mapInstance.current) {
                mapInstance.current.remove();
                mapInstance.current = null;
            }
        };
    }, []);

    // Perbarui markers saat props berubah
    useEffect(() => {
        if (!mapInstance.current || !markersGroup.current) return;

        markersGroup.current.clearLayers();

        const latLngBounds: [number, number][] = [];

        markers.forEach((m) => {
            if (!m.latitude || !m.longitude) return;

            const iconHtml = m.isUser
                ? `<div style="background-color: #EE7358; color: white; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: bold; border: 3px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.3);">📍</div>`
                : `<div style="background-color: #2F6B4F; color: white; width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: bold; border: 3px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.3);">🐟</div>`;

            const customIcon = L.divIcon({
                html: iconHtml,
                className: 'custom-leaflet-marker',
                iconSize: [34, 34],
                iconAnchor: [17, 34],
            });

            const marker = L.marker([m.latitude, m.longitude], { icon: customIcon });

            let popupContent = `<div style="font-family: inherit; font-size: 12px; max-width: 200px;">
                <b style="font-size: 13px; color: #17302B;">${m.title}</b>`;
            if (m.badge) {
                popupContent += `<div style="display: inline-block; background-color: #8DBF6A22; color: #2F6B4F; font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 99px; margin-top: 4px;">${m.badge}</div>`;
            }
            if (m.description) {
                popupContent += `<p style="margin-top: 4px; color: #555;">${m.description}</p>`;
            }
            popupContent += `</div>`;

            marker.bindPopup(popupContent);
            markersGroup.current?.addLayer(marker);

            latLngBounds.push([m.latitude, m.longitude]);
        });

        // Fit map bounds jika ada lebih dari 1 marker
        if (latLngBounds.length > 1) {
            mapInstance.current.fitBounds(latLngBounds, { padding: [40, 40] });
        } else if (latLngBounds.length === 1) {
            mapInstance.current.setView(latLngBounds[0], zoom);
        }
    }, [markers, zoom]);

    return (
        <div className={`relative ${className}`}>
            <div ref={mapRef} className="h-full w-full" />
            {allowPickLocation && (
                <div className="absolute top-2 right-2 z-[400] bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-semibold text-[#17302B] shadow-sm pointer-events-none">
                    Klik peta untuk memilih titik
                </div>
            )}
        </div>
    );
}

function roundCoord(val: number): number {
    return Math.round(val * 10000000) / 10000000;
}
