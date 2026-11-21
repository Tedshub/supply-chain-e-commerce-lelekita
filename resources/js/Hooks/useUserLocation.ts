import { useState, useEffect, useCallback, useRef } from 'react';
import {
    UserCoordinates,
    ambilLokasiTersimpan,
    simpanLokasiUser,
    cekStatusIzinLokasi,
} from '@/Utils/location';

export interface UseUserLocationOptions {
    fallbackLocation?: UserCoordinates;
    authLocation?: UserCoordinates | null;
    autoWatch?: boolean;
}

export function useUserLocation(options: UseUserLocationOptions = {}) {
    const {
        fallbackLocation = { lat: -6.995549, lng: 110.373614 }, // Default Kelurahan Kembangarum
        authLocation = null,
        autoWatch = true,
    } = options;

    const [location, setLocation] = useState<UserCoordinates>(() => {
        const stored = ambilLokasiTersimpan();
        if (stored) return stored;
        if (authLocation?.lat && authLocation?.lng) return authLocation;
        return fallbackLocation;
    });

    const [hasRealGps, setHasRealGps] = useState<boolean>(() => {
        return !!ambilLokasiTersimpan() || !!(authLocation?.lat && authLocation?.lng);
    });

    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isDisconnected, setIsDisconnected] = useState<boolean>(false);
    const [permissionState, setPermissionState] = useState<
        PermissionState | 'unsupported' | 'unknown'
    >('unknown');
    const [statusMessage, setStatusMessage] = useState<string>('');

    const watchIdRef = useRef<number | null>(null);
    const permissionStatusRef = useRef<PermissionStatus | null>(null);

    // Fungsi utama meminta / mendeteksi GPS
    const requestLocation = useCallback(async () => {
        setIsLoading(true);
        setStatusMessage('Mendeteksi sinyal GPS lokasi Anda...');

        if (typeof window === 'undefined' || !navigator.geolocation) {
            setIsLoading(false);
            setIsDisconnected(true);
            setPermissionState('unsupported');
            setStatusMessage('Browser atau perangkat Anda tidak mendukung akses GPS.');
            return;
        }

        // Cek Permissions API
        const perm = await cekStatusIzinLokasi();
        setPermissionState(perm);

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const newCoords: UserCoordinates = {
                    lat: Math.round(pos.coords.latitude * 10000000) / 10000000,
                    lng: Math.round(pos.coords.longitude * 10000000) / 10000000,
                };
                setLocation(newCoords);
                setHasRealGps(true);
                setIsDisconnected(false);
                setIsLoading(false);
                setPermissionState('granted');
                setStatusMessage('Lokasi GPS sebenarnya aktif dan akurat.');
                simpanLokasiUser(newCoords.lat, newCoords.lng);
            },
            (error) => {
                setIsLoading(false);
                setIsDisconnected(true);

                if (error.code === 1) {
                    // PERMISSION_DENIED
                    setPermissionState('denied');
                    setStatusMessage(
                        window.isSecureContext === false
                            ? 'Akses GPS dibatasi pada koneksi HTTP. Gunakan HTTPS atau izinkan akses lokasi di browser Anda.'
                            : 'GPS tidak aktif, mohon aktifkan GPS perangkat Anda dan klik permintaan izin lokasi kembali.'
                    );
                } else if (error.code === 2) {
                    // POSITION_UNAVAILABLE
                    setStatusMessage('Sinyal GPS tidak tersedia atau terputus. Pastikan GPS perangkat Anda dalam keadaan aktif.');
                } else if (error.code === 3) {
                    // TIMEOUT
                    setStatusMessage('Waktu permintaan lokasi habis. Sedang mencoba kembali...');
                } else {
                    setStatusMessage('Gagal memperoleh posisi GPS saat ini.');
                }
            },
            {
                enableHighAccuracy: true,
                timeout: 12000,
                maximumAge: 0,
            }
        );
    }, []);

    // Set lokasi secara manual (misal ketika user klik titik di peta)
    const setManualLocation = useCallback((coords: UserCoordinates) => {
        const rounded: UserCoordinates = {
            lat: Math.round(coords.lat * 10000000) / 10000000,
            lng: Math.round(coords.lng * 10000000) / 10000000,
        };
        setLocation(rounded);
        setHasRealGps(true);
        setIsDisconnected(false);
        setStatusMessage('Titik lokasi Anda ditentukan secara manual via peta.');
        simpanLokasiUser(rounded.lat, rounded.lng);
    }, []);

    // Pemantauan berkala (Watch Position & Permissions change listener)
    useEffect(() => {
        if (typeof window === 'undefined') return;

        // 1. Pantau perubahan izin lokasi
        if (navigator.permissions && navigator.permissions.query) {
            navigator.permissions
                .query({ name: 'geolocation' })
                .then((permStatus) => {
                    permissionStatusRef.current = permStatus;
                    setPermissionState(permStatus.state);

                    permStatus.onchange = () => {
                        setPermissionState(permStatus.state);
                        if (permStatus.state === 'granted') {
                            // Jika user baru saja mengizinkan, langsung panggil GPS
                            setIsDisconnected(false);
                            requestLocation();
                        } else if (permStatus.state === 'denied') {
                            setIsDisconnected(true);
                            setStatusMessage('Akses lokasi dinonaktifkan / ditolak oleh pengguna.');
                        }
                    };
                })
                .catch(() => {});
        }

        // 2. Jalankan deteksi GPS pertama kali saat komponen dibuka
        requestLocation();

        // 3. Pasang watchPosition untuk memastikan jika koneksi GPS terputus atau bergerak
        if (autoWatch && navigator.geolocation) {
            try {
                watchIdRef.current = navigator.geolocation.watchPosition(
                    (pos) => {
                        const newCoords: UserCoordinates = {
                            lat: Math.round(pos.coords.latitude * 10000000) / 10000000,
                            lng: Math.round(pos.coords.longitude * 10000000) / 10000000,
                        };
                        setLocation(newCoords);
                        setHasRealGps(true);
                        setIsDisconnected(false);
                        simpanLokasiUser(newCoords.lat, newCoords.lng);
                    },
                    (err) => {
                        if (err.code === 1 || err.code === 2) {
                            setIsDisconnected(true);
                        }
                    },
                    {
                        enableHighAccuracy: true,
                        timeout: 20000,
                        maximumAge: 5000,
                    }
                );
            } catch {}
        }

        // 4. Dengarkan event eksternal jika lokasi diperbarui dari komponen lain
        const handleExternalLocationUpdate = (e: Event) => {
            const customEvent = e as CustomEvent<UserCoordinates>;
            if (customEvent.detail?.lat && customEvent.detail?.lng) {
                setLocation(customEvent.detail);
                setHasRealGps(true);
                setIsDisconnected(false);
            }
        };

        window.addEventListener('location-updated', handleExternalLocationUpdate);

        return () => {
            if (watchIdRef.current !== null && navigator.geolocation) {
                navigator.geolocation.clearWatch(watchIdRef.current);
            }
            if (permissionStatusRef.current) {
                permissionStatusRef.current.onchange = null;
            }
            window.removeEventListener('location-updated', handleExternalLocationUpdate);
        };
    }, [autoWatch, requestLocation]);

    return {
        location,
        hasRealGps,
        isLoading,
        isDisconnected,
        permissionState,
        statusMessage,
        requestLocation,
        setManualLocation,
    };
}
