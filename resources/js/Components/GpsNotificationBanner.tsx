import { useState } from 'react';
import { AlertTriangle, Navigation, X, ShieldAlert } from 'lucide-react';

interface GpsNotificationBannerProps {
    isDisconnected: boolean;
    permissionState?: string;
    onRecheck: () => void;
    isLoading?: boolean;
    message?: string;
    className?: string;
}

export default function GpsNotificationBanner({
    isDisconnected,
    permissionState,
    onRecheck,
    isLoading = false,
    message,
    className = '',
}: GpsNotificationBannerProps) {
    const [dismissed, setDismissed] = useState(false);

    // Jangan tampilkan jika sudah di-dismiss atau GPS aktif normal
    if (dismissed || !isDisconnected) {
        return null;
    }

    const isDenied = permissionState === 'denied';

    return (
        <div
            className={`w-full rounded-2xl p-4 border transition-all animate-in fade-in slide-in-from-top-2 duration-300 ${
                isDenied
                    ? 'bg-amber-50/95 border-amber-200 text-amber-950'
                    : 'bg-rose-50/95 border-rose-200 text-rose-950'
            } ${className}`}
        >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                    <div
                        className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                            isDenied ? 'bg-amber-200/60 text-amber-800' : 'bg-rose-200/60 text-rose-800'
                        }`}
                    >
                        {isDenied ? (
                            <ShieldAlert className="w-5 h-5" />
                        ) : (
                            <AlertTriangle className="w-5 h-5" />
                        )}
                    </div>

                    <div className="space-y-0.5">
                        <div className="font-extrabold text-xs sm:text-sm">
                            {isDenied
                                ? 'GPS Nonaktif'
                                : 'Koneksi GPS Lokasi Terputus'}
                        </div>
                        <p className="text-xs text-stone-600 leading-relaxed">
                            {message ||
                                (isDenied
                                    ? 'Mohon izinkan akses lokasi di browser atau pastikan menggunakan HTTPS agar sistem dapat menampilkan kolam lele terdekat Anda.'
                                    : 'Sinyal lokasi terputus atau GPS perangkat mati. Aktifkan GPS untuk akurasi jarak & stok lele.')}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <button
                        type="button"
                        onClick={onRecheck}
                        disabled={isLoading}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white text-xs font-bold transition-all shadow-xs active:scale-95 disabled:opacity-50"
                    >
                        <Navigation className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                        <span>{isLoading ? 'Mengecek GPS...' : 'Minta Izin GPS Ulang'}</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setDismissed(true)}
                        className="p-1.5 rounded-full hover:bg-black/5 text-stone-400 hover:text-stone-700 transition-colors"
                        title="Tutup pemberitahuan"
                        aria-label="Tutup pemberitahuan"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
