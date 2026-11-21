export interface UserCoordinates {
    lat: number;
    lng: number;
}

const LAT_KEY = 'lelekita_user_lat';
const LNG_KEY = 'lelekita_user_lng';

export const ambilLokasiTersimpan = (): UserCoordinates | null => {
    if (typeof window === 'undefined') return null;
    try {
        const lat = localStorage.getItem(LAT_KEY);
        const lng = localStorage.getItem(LNG_KEY);
        if (lat && lng) {
            const parsedLat = parseFloat(lat);
            const parsedLng = parseFloat(lng);
            if (!isNaN(parsedLat) && !isNaN(parsedLng)) {
                return { lat: parsedLat, lng: parsedLng };
            }
        }
        return null;
    } catch {
        return null;
    }
};

export const simpanLokasiUser = (lat: number, lng: number): void => {
    if (typeof window === 'undefined') return;
    try {
        const roundedLat = Math.round(lat * 10000000) / 10000000;
        const roundedLng = Math.round(lng * 10000000) / 10000000;
        localStorage.setItem(LAT_KEY, String(roundedLat));
        localStorage.setItem(LNG_KEY, String(roundedLng));
        window.dispatchEvent(
            new CustomEvent('location-updated', {
                detail: { lat: roundedLat, lng: roundedLng },
            })
        );
    } catch (e) {
        console.error('Gagal menyimpan koordinat lokasi', e);
    }
};

export const hapusLokasiTersimpan = (): void => {
    if (typeof window === 'undefined') return;
    try {
        localStorage.removeItem(LAT_KEY);
        localStorage.removeItem(LNG_KEY);
    } catch {}
};

export const cekStatusIzinLokasi = async (): Promise<PermissionState | 'unsupported'> => {
    if (typeof window === 'undefined' || !navigator.permissions || !navigator.permissions.query) {
        return 'unsupported';
    }
    try {
        const status = await navigator.permissions.query({ name: 'geolocation' });
        return status.state;
    } catch {
        return 'unsupported';
    }
};
