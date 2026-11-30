import { useState, useEffect, useRef } from 'react';
import { AlertTriangle, Navigation, X, ShieldAlert, Loader2, CheckCircle2 } from 'lucide-react';

interface GpsNotificationBannerProps {
    hasRealGps?: boolean;
    isDisconnected?: boolean;
    permissionState?: string;
    onRecheck: () => void;
    isLoading?: boolean;
    message?: string;
    className?: string;
}

export default function GpsNotificationBanner({
    hasRealGps = false,
    isDisconnected = false,
    permissionState,
    onRecheck,
    isLoading = false,
    message,
    className = '',
}: GpsNotificationBannerProps) {
    const isLocationKnown = hasRealGps && !isDisconnected;
    const [showSuccess, setShowSuccess] = useState<boolean>(isLocationKnown);
    const [dismissedWarning, setDismissedWarning] = useState<boolean>(false);
    const prevLocationKnownRef = useRef<boolean>(isLocationKnown);

    useEffect(() => {
        if (isLocationKnown) {
            // Tampilkan banner notifikasi ketika pertama kali lokasi terdeteksi atau saat GPS aktif kembali
            setShowSuccess(true);
            const timer = setTimeout(() => {
                setShowSuccess(false);
            }, 5000);
            return () => clearTimeout(timer);
        } else {
            // Ketika GPS terputus atau tidak aktif, matikan banner sukses dan aktifkan kembali banner warning
            setShowSuccess(false);
            setDismissedWarning(false);
        }
    }, [isLocationKnown]);

    // Jika lokasi berhasil terdeteksi / diperbarui dan banner sukses aktif
    if (isLocationKnown) {
        if (!showSuccess) {
            return null;
        }

        return (
            <div className={`sticky top-16 sm:top-20 z-40 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-1 ${className}`}>
                <div className="w-full rounded-2xl p-4 border transition-all duration-300 shadow-xl backdrop-blur-md bg-emerald-50/95 border-emerald-300 text-emerald-950 animate-in fade-in slide-in-from-top-2">
                    <div className="flex items-start sm:items-center justify-between gap-3">
                        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                            <div className="p-2 rounded-xl bg-emerald-200/70 text-emerald-800 shrink-0 mt-0.5 sm:mt-0">
                                <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                            </div>

                            <div className="space-y-0.5 min-w-0 flex-1">
                                <div className="font-extrabold text-xs sm:text-sm text-emerald-950 flex items-center gap-2">
                                    <span>Lokasi Anda berhasil diperbarui</span>
                                </div>
                                <p className="text-xs text-emerald-900/80 leading-relaxed break-words">
                                    {message || 'Titik koordinat lokasi Anda terdeteksi. Sistem menampilkan stok kolam RW dan jarak terdekat secara akurat.'}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowSuccess(false)}
                            className="p-1.5 rounded-full hover:bg-black/5 text-emerald-800 hover:text-emerald-950 transition-colors cursor-pointer shrink-0 -mr-1 -mt-1 sm:mt-0"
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

    // Jika lokasi belum diketahui / GPS terputus
    if (dismissedWarning) {
        return null;
    }

    const isDenied = permissionState === 'denied';

    return (
        <div className={`sticky top-16 sm:top-20 z-40 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-1 ${className}`}>
            <div
                className={`w-full rounded-2xl p-4 border transition-all duration-300 shadow-xl backdrop-blur-md ${
                    isDenied
                        ? 'bg-amber-50/95 border-amber-200 text-amber-950'
                        : isDisconnected
                        ? 'bg-rose-50/95 border-rose-200 text-rose-950'
                        : 'bg-emerald-50/95 border-emerald-200 text-emerald-950'
                }`}
            >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start justify-between gap-3 min-w-0 flex-1">
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                            <div
                                className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                                    isDenied
                                        ? 'bg-amber-200/60 text-amber-800'
                                        : isDisconnected
                                        ? 'bg-rose-200/60 text-rose-800'
                                        : 'bg-emerald-200/60 text-emerald-800'
                                }`}
                            >
                                {isLoading ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : isDenied ? (
                                    <ShieldAlert className="w-5 h-5" />
                                ) : (
                                    <AlertTriangle className="w-5 h-5" />
                                )}
                            </div>

                            <div className="space-y-0.5 min-w-0 flex-1">
                                <div className="font-extrabold text-xs sm:text-sm">
                                    {isLoading
                                        ? 'Mendeteksi Lokasi GPS...'
                                        : isDenied
                                        ? 'GPS Nonaktif / Izin Belum Diberikan'
                                        : isDisconnected
                                        ? 'Koneksi GPS Lokasi Terputus'
                                        : 'Menunggu Lokasi GPS Terdeteksi'}
                                </div>
                                <p className="text-xs text-stone-600 leading-relaxed break-words">
                                    {message ||
                                        (isLoading
                                            ? 'Sedang mencari titik koordinat GPS perangkat Anda untuk mengukur jarak ke kolam RW terdekat...'
                                            : isDenied
                                            ? 'Akses lokasi belum diizinkan. Silakan izinkan akses lokasi di browser untuk menemukan kolam RW dan stok lele terdekat.'
                                            : isDisconnected
                                            ? 'Sinyal lokasi terputus atau GPS perangkat mati. Aktifkan GPS untuk akurasi jarak & stok lele.'
                                            : 'Aktifkan GPS perangkat Anda agar sistem dapat menampilkan lele segar dari kolam terdekat.')}
                                </p>
                            </div>
                        </div>

                        {/* Tombol X di mobile langsung satu baris dengan header */}
                        <button
                            type="button"
                            onClick={() => setDismissedWarning(true)}
                            className="sm:hidden p-1.5 rounded-full hover:bg-black/5 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer shrink-0 -mr-1 -mt-1"
                            title="Tutup pemberitahuan"
                            aria-label="Tutup pemberitahuan"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-center shrink-0 pl-11 sm:pl-0">
                        <button
                            type="button"
                            onClick={onRecheck}
                            disabled={isLoading}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white text-xs font-bold transition-all shadow-xs active:scale-95 disabled:opacity-50 cursor-pointer"
                        >
                            {isLoading ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                                <Navigation className="w-3.5 h-3.5" />
                            )}
                            <span>{isLoading ? 'Mengecek GPS...' : 'Cek GPS'}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setDismissedWarning(true)}
                            className="hidden sm:inline-flex p-1.5 rounded-full hover:bg-black/5 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
                            title="Tutup pemberitahuan"
                            aria-label="Tutup pemberitahuan"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
