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
    center = [-6.995549, 110.373614], // Kelurahan Kembangarum, Semarang Barat
    zoom = 17,
    markers = [],
    onPilihTitik,
    allowPickLocation = false,
    className = 'h-80 w-full rounded-2xl overflow-hidden',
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
                scrollWheelZoom: false, // Scroll roda mouse tidak langsung zoom
                touchZoom: true,        // Memungkinkan zoom in / zoom out dua jari di layar sentuh
                dragging: true,         // Memungkinkan geser peta
                doubleClickZoom: true,  // Double tap untuk zoom
            });

            // Pastikan gesture zoom dua jari aktif
            if (map.touchZoom) {
                map.touchZoom.enable();
            }

            // 1. Lapisan Dasar: Citra Satelit Gratis (Esri World Imagery)
            L.tileLayer(
                'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
                {
                    attribution:
                        '&copy; <a href="https://www.esri.com/" target="_blank" rel="noopener">Esri</a>, Earthstar Geographics',
                    maxZoom: 19,
                }
            ).addTo(map);

            // 2. Lapisan Referensi: Label Jalan & Tempat (Hybrid)
            L.tileLayer(
                'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
                {
                    maxZoom: 19,
                }
            ).addTo(map);

            const group = L.layerGroup().addTo(map);
            markersGroup.current = group;
            mapInstance.current = map;

            setTimeout(() => {
                map.invalidateSize();
            }, 250);

            if (allowPickLocation && onPilihTitik) {
                map.on('click', (e: L.LeafletMouseEvent) => {
                    const { lat, lng } = e.latlng;
                    onPilihTitik(roundCoord(lat), roundCoord(lng));
                });
            }

            // Mendukung Zoom In & Zoom Out Dua Jari (Pinch-to-Zoom) di Desktop Trackpad / Touchpad
            const container = mapRef.current;
            const handleWheel = (e: WheelEvent) => {
                // Pada laptop trackpad (Windows Precision Touchpad & Mac Trackpad),
                // gesture cubit dua jari (pinch-to-zoom) dikirimkan oleh browser sebagai WheelEvent dengan e.ctrlKey = true.
                if (e.ctrlKey) {
                    e.preventDefault();

                    const zoomDelta = -e.deltaY * 0.015;
                    const currentZoom = map.getZoom();
                    const minZoom = map.getMinZoom();
                    const maxZoom = map.getMaxZoom();
                    const targetZoom = Math.min(Math.max(currentZoom + zoomDelta, minZoom), maxZoom);

                    const rect = container.getBoundingClientRect();
                    const mousePoint = L.point(e.clientX - rect.left, e.clientY - rect.top);
                    map.setZoomAround(mousePoint, targetZoom, { animate: false });
                }
            };

            // Handler untuk Safari macOS trackpad pinch gesture
            let gestureStartZoom = 0;
            const handleGestureStart = (e: any) => {
                e.preventDefault();
                gestureStartZoom = map.getZoom();
            };

            const handleGestureChange = (e: any) => {
                e.preventDefault();
                if (gestureStartZoom) {
                    const targetZoom = Math.min(
                        Math.max(gestureStartZoom + Math.log2(e.scale), map.getMinZoom()),
                        map.getMaxZoom()
                    );
                    const rect = container.getBoundingClientRect();
                    const mousePoint = L.point(e.clientX - rect.left, e.clientY - rect.top);
                    map.setZoomAround(mousePoint, targetZoom, { animate: false });
                }
            };

            container.addEventListener('wheel', handleWheel, { passive: false });
            container.addEventListener('gesturestart', handleGestureStart, { passive: false });
            container.addEventListener('gesturechange', handleGestureChange, { passive: false });

            // Fitur tambahan: ketika peta diklik (fokus), mouse wheel zoom otomatis aktif
            map.on('focus', () => map.scrollWheelZoom.enable());
            map.on('blur', () => map.scrollWheelZoom.disable());
        }

        return () => {
            const container = mapRef.current;
            if (container) {
                // Event listener dibersihkan saat unmount
                container.onwheel = null;
            }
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

            const isUser = !!m.isUser;
            const iconHtml = isUser
                ? `<div style="display: flex; align-items: center; justify-content: center; width: 34px; height: 42px;">
                     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="34" height="42" style="filter: drop-shadow(0 3px 5px rgba(0,0,0,0.45)); display: block;">
                       <path fill="#EE7358" stroke="#FFFFFF" stroke-width="1.5" stroke-linejoin="round" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
                       <circle cx="12" cy="9" r="2.8" fill="#FFFFFF"/>
                     </svg>
                   </div>`
                : `<div style="background-color: #2F6B4F; width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 4px 8px rgba(0,0,0,0.3); overflow: hidden; padding: 4px;">
                     <img src="/icon_lele.png" alt="Titik RW" style="width: 100%; height: 100%; object-fit: contain; display: block;" />
                   </div>`;

            const customIcon = L.divIcon({
                html: iconHtml,
                className: 'custom-leaflet-marker',
                iconSize: isUser ? [34, 42] : [38, 38],
                iconAnchor: isUser ? [17, 42] : [19, 38],
                popupAnchor: isUser ? [0, -42] : [0, -38],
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
        <div className={`relative z-0 isolate overflow-hidden rounded-2xl ${className}`}>
            <div ref={mapRef} className="h-full w-full" style={{ touchAction: 'none' }} />
            {allowPickLocation && (
                <div className="absolute top-2 right-2 z-[400] bg-black/60 text-white backdrop-blur-sm px-3 py-1.5 rounded-full text-[11px] font-semibold shadow-sm pointer-events-none border border-white/20">
                    Sentuh peta untuk memilih titik
                </div>
            )}
        </div>
    );
}

function roundCoord(val: number): number {
    return Math.round(val * 10000000) / 10000000;
}
