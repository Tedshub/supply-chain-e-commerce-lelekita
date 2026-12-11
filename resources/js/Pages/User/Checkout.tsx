import { useEffect, useState, useMemo } from 'react';
import { Head, useForm, usePage, Link } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';
import Footer from '@/Components/Footer';
import FlashMessage from '@/Components/FlashMessage';
import PetaLeaflet from '@/Components/PetaLeaflet';
import GpsNotificationBanner from '@/Components/GpsNotificationBanner';
import { useUserLocation } from '@/Hooks/useUserLocation';
import { ambilLokasiTersimpan, simpanLokasiUser } from '@/Utils/location';
import { Product, Rw } from '@/types';
import { ambilKeranjang, ubahQtyKeranjang, kosongkanKeranjang, CartItem } from '@/Utils/cart';
import {
    MapPin,
    Navigation,
    ShoppingBag,
    ArrowRight,
    AlertTriangle,
    ShieldCheck,
    CreditCard,
    Banknote,
    Check,
    Copy,
    Info,
    Upload,
} from 'lucide-react';

interface CheckoutProps {
    products: { data: Product[] };
    rws?: { data: Rw[] };
    default_location: {
        latitude: number;
        longitude: number;
        alamat: string;
    };
}

export default function Checkout({ products, rws, default_location }: CheckoutProps) {
    const { auth } = usePage<any>().props;
    const isLoggedIn = !!auth?.user;
    const [keranjang, setKeranjang] = useState<CartItem[]>([]);
    const [copiedRekeningId, setCopiedRekeningId] = useState<number | string | null>(null);

    const daftarRw = rws?.data || [];
    const storedCoords = ambilLokasiTersimpan();

    const { data, setData, post, processing, errors } = useForm({
        items: [] as Array<{ product_id: number; qty: number; rw_id?: number }>,
        latitude: storedCoords?.lat || default_location.latitude || -6.995549,
        longitude: storedCoords?.lng || default_location.longitude || 110.373614,
        alamat: default_location.alamat || '',
        catatan: '',
        metode_pembayaran: 'TRANSFER' as 'TRANSFER' | 'COD',
        bukti_transfer: null as File | null,
    });

    // File bukti transfer per-RW (key: rw_id)
    const [buktiPerRw, setBuktiPerRw] = useState<{ [rwId: string]: File }>({});

    // Pantau & periksa status GPS secara aktif
    const {
        location: gpsCoords,
        hasRealGps,
        isLoading: loadingGps,
        isDisconnected: isGpsDisconnected,
        permissionState: gpsPermissionState,
        statusMessage: gpsStatusMsg,
        requestLocation: deteksiLokasiGps,
    } = useUserLocation({
        authLocation:
            default_location.latitude && default_location.longitude
                ? { lat: default_location.latitude, lng: default_location.longitude }
                : null,
    });

    // Sinkronkan koordinat GPS terbaru ke form jika belum diubah manual
    useEffect(() => {
        if (hasRealGps && gpsCoords) {
            setData((prev) => ({
                ...prev,
                latitude: gpsCoords.lat,
                longitude: gpsCoords.lng,
            }));
        }
    }, [gpsCoords, hasRealGps]);

    useEffect(() => {
        const itemTersimpan = ambilKeranjang();
        setKeranjang(itemTersimpan);
    }, []);

    // Hitung RW terdekat berdasarkan koordinat pembeli sebagai fallback
    const rwTerdekat = useMemo(() => {
        if (!daftarRw.length) return null;
        let minDistance = Infinity;
        let nearest: Rw = daftarRw[0];

        for (const rw of daftarRw) {
            const dLat = (rw.latitude - data.latitude) * (Math.PI / 180);
            const dLon = (rw.longitude - data.longitude) * (Math.PI / 180);
            const a =
                Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(data.latitude * (Math.PI / 180)) *
                    Math.cos(rw.latitude * (Math.PI / 180)) *
                    Math.sin(dLon / 2) *
                    Math.sin(dLon / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            const dist = 6371 * c; // km
            if (dist < minDistance) {
                minDistance = dist;
                nearest = rw;
            }
        }
        return {
            rw: nearest,
            jarakKm: Math.round(minDistance * 10) / 10,
        };
    }, [daftarRw, data.latitude, data.longitude]);

    // Kelompokkan item belanja berdasarkan RW penyedia lele
    const itemsByRw = useMemo(() => {
        const groups: {
            [key: string]: {
                rw: Rw;
                items: CartItem[];
                subtotal: number;
                totalKg: number;
            };
        } = {};

        for (const it of keranjang) {
            const targetRw = (it.rw_id ? daftarRw.find((r) => r.id === it.rw_id) : null) ||
                (it.rw_id
                    ? ({
                          id: it.rw_id,
                          nama: it.rw_nama || 'Kolam RW',
                          alamat: it.rw_alamat || '',
                          kontak: it.rw_kontak || '',
                          jam_pengambilan: it.rw_jam_pengambilan || '08:00',
                          latitude: data.latitude,
                          longitude: data.longitude,
                          is_active: true,
                      } as Rw)
                    : rwTerdekat?.rw);

            if (!targetRw) continue;

            const key = String(targetRw.id);
            if (!groups[key]) {
                groups[key] = {
                    rw: targetRw,
                    items: [],
                    subtotal: 0,
                    totalKg: 0,
                };
            }

            groups[key].items.push(it);
            groups[key].subtotal += it.harga * it.qty;
            groups[key].totalKg += it.kg_per_unit * it.qty;
        }

        return Object.values(groups);
    }, [keranjang, daftarRw, rwTerdekat, data.latitude, data.longitude]);

    // Sinkronkan items dan alamat snapshot pengambilan ke form
    useEffect(() => {
        if (keranjang.length > 0) {
            setData((prev) => ({
                ...prev,
                items: keranjang.map((item) => ({
                    product_id: item.product_id,
                    qty: item.qty,
                    rw_id: item.rw_id || (rwTerdekat?.rw ? rwTerdekat.rw.id : undefined),
                })),
            }));

            // Alamat otomatis terisi alamat RW tempat pengambilan
            if (itemsByRw.length > 0) {
                const combinedAddress = itemsByRw
                    .map((g) => `${g.rw.nama}: ${g.rw.alamat} (Jam: ${g.rw.jam_pengambilan || '08:00 - 17:00 WIB'})`)
                    .join(' | ');
                setData('alamat', combinedAddress);
            }
        }
    }, [keranjang, itemsByRw]);

    const updateQty = (productId: number, qty: number, rwId?: number) => {
        ubahQtyKeranjang(productId, qty, rwId);
        const itemBaru = ambilKeranjang();
        setKeranjang(itemBaru);
    };

    const deteksiLokasi = () => {
        deteksiLokasiGps();
    };

    const copyRekening = (id: number | string, text: string) => {
        navigator.clipboard.writeText(text);
        setCopiedRekeningId(id);
        setTimeout(() => setCopiedRekeningId(null), 2000);
    };

    const handleFileChangeRw = (rwId: number | string, file: File | null) => {
        if (!file) {
            setBuktiPerRw((prev) => {
                const updated = { ...prev };
                delete updated[String(rwId)];
                return updated;
            });
            return;
        }

        setBuktiPerRw((prev) => ({
            ...prev,
            [String(rwId)]: file,
        }));

        // Juga set di data form jika ada 1 file
        setData(`bukti_transfer_${rwId}` as any, file);
        setData('bukti_transfer', file);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isLoggedIn) {
            window.location.href = route('login');
            return;
        }

        // Pastikan setiap file bukti transfer tersinkron ke payload form
        Object.entries(buktiPerRw).forEach(([rwKey, file]) => {
            setData(`bukti_transfer_${rwKey}` as any, file);
        });

        post(route('user.checkout.store'), {
            forceFormData: true,
            onSuccess: () => {
                kosongkanKeranjang();
            },
        });
    };

    const totalHarga = keranjang.reduce((sum, item) => sum + item.harga * item.qty, 0);
    const totalKg = keranjang.reduce((sum, item) => sum + item.kg_per_unit * item.qty, 0);

    // Marker Peta: Posisi Pengambilan di masing-masing RW + Posisi Pembeli
    const petaMarkers = useMemo(() => {
        const markers: any[] = [];

        itemsByRw.forEach((group) => {
            if (group.rw && group.rw.latitude && group.rw.longitude) {
                markers.push({
                    id: `rw-${group.rw.id}`,
                    latitude: group.rw.latitude,
                    longitude: group.rw.longitude,
                    title: `Titik Kolam ${group.rw.nama}`,
                    description: `${group.rw.alamat} (Jam: ${group.rw.jam_pengambilan || '08:00 - 17:00 WIB'})`,
                    badge: group.rw.nama,
                    isUser: false,
                });
            }
        });

        markers.push({
            id: 'pembeli-titik',
            latitude: data.latitude,
            longitude: data.longitude,
            title: 'Posisi Anda Saat Ini',
            badge: 'Lokasi Anda',
            isUser: true,
        });

        return markers;
    }, [itemsByRw, data.latitude, data.longitude]);

    const isAdminOrSuperadmin = Boolean(
        auth?.user && (auth.user.role === 'admin' || auth.user.role === 'superadmin')
    );

    if (isAdminOrSuperadmin) {
        return (
            <div className="min-h-screen bg-[#F6F2EA] text-[#17302B] font-sans">
                <Head title="Pemesanan Dinonaktifkan — LeleKita" />
                <Navbar />
                <main className="max-w-md mx-auto px-4 py-20 text-center">
                    <div className="bg-white rounded-3xl p-8 border border-[#17302B]/10 shadow-sm space-y-4">
                        <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
                            <AlertTriangle className="w-6 h-6" />
                        </div>
                        <h1 className="text-xl font-black text-[#17302B]">Pemesanan Khusus Pembeli</h1>
                        <p className="text-xs text-stone-600 leading-relaxed">
                            Akun Anda saat ini masuk sebagai <b>{auth.user?.role === 'admin' ? 'Admin RW' : 'Superadmin'}</b>. Pemesanan lele hanya diperuntukkan bagi akun <b>Pembeli</b>.
                        </p>
                        <div className="pt-2">
                            <Link
                                href={auth.user?.role === 'admin' ? route('admin.dashboard') : route('superadmin.dashboard')}
                                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#17302B] text-white text-xs font-bold hover:bg-[#2F6B4F] transition-all shadow-xs"
                            >
                                <span>Kembali ke Dashboard</span>
                            </Link>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F6F2EA] text-[#17302B] font-sans">
            <Head title="Checkout Pesanan — LeleKita" />

            <FlashMessage />
            <Navbar />

            {/* Banner Notifikasi Status GPS Sticky di Bawah Navbar */}
            <GpsNotificationBanner
                hasRealGps={hasRealGps}
                isDisconnected={isGpsDisconnected}
                permissionState={gpsPermissionState}
                onRecheck={deteksiLokasiGps}
                isLoading={loadingGps}
                message={gpsStatusMsg}
            />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 pb-24 md:pb-16">
                <div className="mb-8">
                    <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                        Pemesanan Langsung
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-black text-[#17302B] mt-1">
                        Checkout & Pembayaran
                    </h1>
                    <p className="text-sm text-stone-600 mt-1">
                        Ambil lele segar langsung di titik kolam RW penyedia. Bayar via transfer rekening atau bayar di tempat (COD).
                    </p>
                </div>

                {keranjang.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center border border-[#17302B]/10 max-w-lg mx-auto shadow-sm">
                        <ShoppingBag className="w-16 h-16 text-stone-300 mx-auto mb-4" />
                        <h2 className="text-xl font-bold text-[#17302B]">Keranjang Belanja Kosong</h2>
                        <p className="text-sm text-stone-500 mt-2 mb-6">
                            Anda belum memilih produk lele segar dari katalog kami.
                        </p>
                        <a
                            href="/#kolam-rw"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white font-bold text-sm shadow-md transition-all"
                        >
                            <span>Pilih Lele Segar</span>
                            <ArrowRight className="w-4 h-4" />
                        </a>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {/* Kolom Kiri: Titik Lokasi & Alamat Pengambilan */}
                        <div className="lg:col-span-7 space-y-6">
                            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-5">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 font-bold text-lg text-[#17302B]">
                                        <MapPin className="w-5 h-5 text-[#2F6B4F]" />
                                        <span>Titik Kolam Pengambilan Lele</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={deteksiLokasi}
                                        className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-[#8DBF6A]/20 text-[#2F6B4F] hover:bg-[#8DBF6A]/40 transition-colors"
                                    >
                                        <Navigation className="w-3.5 h-3.5" />
                                        <span>Gunakan GPS Saya</span>
                                    </button>
                                </div>

                                <p className="text-xs text-stone-500">
                                    Peta di bawah menunjukkan lokasi kolam RW penyedia lele tempat Anda mengambil pesanan.
                                </p>

                                <PetaLeaflet
                                    center={[data.latitude, data.longitude]}
                                    allowPickLocation={true}
                                    onPilihTitik={(lat, lng) => {
                                        setData((prev) => ({ ...prev, latitude: lat, longitude: lng }));
                                        simpanLokasiUser(lat, lng);
                                    }}
                                    markers={petaMarkers}
                                    className="h-64 sm:h-72 w-full rounded-2xl border border-stone-200"
                                />

                                {/* Informasi Alamat Pengambilan Otomatis dari Admin RW (Point 4) */}
                                <div className="space-y-3 pt-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                                        <MapPin className="w-4 h-4 text-[#2F6B4F]" />
                                        <span>Alamat Lengkap / Patokan Pengambilan (Dari Admin RW)</span>
                                    </label>

                                    <div className="space-y-3">
                                        {itemsByRw.map((group, idx) => (
                                            <div
                                                key={group.rw?.id || idx}
                                                className="bg-[#F6F2EA] p-4 rounded-2xl border border-[#17302B]/10 space-y-2"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-extrabold text-sm text-[#17302B] flex items-center gap-1.5">
                                                        <span className="w-2 h-2 rounded-full bg-[#2F6B4F]" />
                                                        <span>{group.rw?.nama || 'Kolam RW Penyedia'}</span>
                                                    </span>
                                                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#2F6B4F]/10 text-[#2F6B4F]">
                                                        RW Penyedia {itemsByRw.length > 1 ? `#${idx + 1}` : ''}
                                                    </span>
                                                </div>

                                                <p className="text-xs text-stone-700 leading-relaxed font-medium">
                                                    {group.rw?.alamat || 'Alamat kolam RW penyedia'}
                                                </p>

                                                <div className="flex flex-wrap items-center gap-4 text-[11px] text-stone-500 pt-1 border-t border-[#17302B]/5">
                                                    {group.rw?.kontak && (
                                                        <span>
                                                            Kontak Admin: <b className="text-stone-800">{group.rw.kontak}</b>
                                                        </span>
                                                    )}
                                                    {group.rw?.jam_pengambilan && (
                                                        <span>
                                                            Jam Pengambilan: <b className="text-stone-800">{group.rw.jam_pengambilan || '08:00 - 17:00 WIB'}</b>
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Catatan Khusus untuk Penjual */}
                                    <div className="space-y-1 pt-2">
                                        <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                                            Catatan Khusus untuk Admin RW (Opsional)
                                        </label>
                                        <input
                                            type="text"
                                            value={data.catatan}
                                            onChange={(e) => setData('catatan', e.target.value)}
                                            placeholder="Contoh: Tolong disiapkan sebelum jam 11 siang..."
                                            className="w-full rounded-2xl border-stone-200 focus:border-[#2F6B4F] focus:ring-[#2F6B4F] text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Pilihan Metode Pembayaran & Multi-RW Bank Transfer (Point 5) */}
                            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-6">
                                <div>
                                    <h2 className="font-bold text-lg text-[#17302B] flex items-center gap-2">
                                        <CreditCard className="w-5 h-5 text-[#2F6B4F]" />
                                        <span>Metode Pembayaran</span>
                                    </h2>
                                    <p className="text-xs text-stone-500 mt-0.5">
                                        Pilih cara pembayaran transfer langsung ke rekening RW atau bayar di tempat (COD).
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Transfer Bank */}
                                    <label
                                        className={`flex flex-col p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                                            data.metode_pembayaran === 'TRANSFER'
                                                ? 'border-[#2F6B4F] bg-[#8DBF6A]/10 shadow-xs'
                                                : 'border-stone-200 hover:border-stone-300 bg-white'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2 font-bold text-sm text-[#17302B]">
                                                <CreditCard className="w-4 h-4 text-[#2F6B4F]" />
                                                <span>Transfer Bank Manual</span>
                                            </div>
                                            <input
                                                type="radio"
                                                name="metode_pembayaran"
                                                value="TRANSFER"
                                                checked={data.metode_pembayaran === 'TRANSFER'}
                                                onChange={() => setData('metode_pembayaran', 'TRANSFER')}
                                                className="text-[#2F6B4F] focus:ring-[#2F6B4F]"
                                            />
                                        </div>
                                    </label>

                                    {/* Bayar di Tempat (COD) */}
                                    <label
                                        className={`flex flex-col p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                                            data.metode_pembayaran === 'COD'
                                                ? 'border-[#2F6B4F] bg-[#8DBF6A]/10 shadow-xs'
                                                : 'border-stone-200 hover:border-stone-300 bg-white'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2 font-bold text-sm text-[#17302B]">
                                                <Banknote className="w-4 h-4 text-[#2F6B4F]" />
                                                <span>Bayar di Tempat (COD)</span>
                                            </div>
                                            <input
                                                type="radio"
                                                name="metode_pembayaran"
                                                value="COD"
                                                checked={data.metode_pembayaran === 'COD'}
                                                onChange={() => setData('metode_pembayaran', 'COD')}
                                                className="text-[#2F6B4F] focus:ring-[#2F6B4F]"
                                            />
                                        </div>
                                    </label>
                                </div>
                                {errors.metode_pembayaran && (
                                    <p className="text-xs text-rose-600 font-semibold">{errors.metode_pembayaran}</p>
                                )}

                                {/* Rincian Pembayaran Transfer per RW Penyedia (Point 5) */}
                                {data.metode_pembayaran === 'TRANSFER' && (
                                    !isLoggedIn ? (
                                        <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-3">
                                            <div className="flex items-start gap-2.5">
                                                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                                <div className="space-y-1">
                                                    <div className="font-bold text-sm text-amber-950">
                                                        Login Diperlukan untuk Melihat Rekening Pembayaran
                                                    </div>
                                                    <p className="leading-relaxed">
                                                        Demi keamanan data pengelola kolam RW, informasi rekening tujuan transfer hanya ditampilkan setelah Anda masuk (login) sebagai pembeli.
                                                    </p>
                                                </div>
                                            </div>
                                            <div>
                                                <Link
                                                    href={route('login')}
                                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2F6B4F] hover:bg-[#17302B] text-white font-bold text-xs transition-colors"
                                                >
                                                    <span>Masuk Sekarang</span>
                                                    <ArrowRight className="w-3.5 h-3.5" />
                                                </Link>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {itemsByRw.length > 1 && (
                                                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                                                    <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                                    <span>
                                                        Anda memesan dari <b>{itemsByRw.length} RW Penyedia Lele berbeda</b>. Silakan transfer ke rekening masing-masing RW di bawah dan unggah bukti pembayarannya sesuai RW tujuan.
                                                    </span>
                                                </div>
                                            )}

                                            {itemsByRw.map((group, idx) => (
                                                <div
                                                    key={group.rw?.id || idx}
                                                    className="p-5 rounded-2xl bg-[#F6F2EA] border border-[#17302B]/10 space-y-4"
                                                >
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div>
                                                            <span className="text-[11px] font-bold text-[#EE7358] uppercase tracking-wider">
                                                                Tujuan Transfer {itemsByRw.length > 1 ? `#${idx + 1}` : ''}
                                                            </span>
                                                            <h3 className="text-sm font-extrabold text-[#17302B] mt-0.5">
                                                                {group.rw?.nama || 'Kas RW'}
                                                            </h3>
                                                        </div>
                                                        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                                                            Rekening RW
                                                        </span>
                                                    </div>

                                                    <div className="bg-white p-4 rounded-xl border border-stone-200/80 space-y-2 text-xs">
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-stone-500">Bank / E-Wallet:</span>
                                                            <span className="font-extrabold text-[#17302B]">
                                                                {group.rw?.nama_bank || '—'}
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-stone-500">No. Rekening:</span>
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-mono font-black text-sm text-[#2F6B4F]">
                                                                    {group.rw?.nomor_rekening || '—'}
                                                                </span>
                                                                {group.rw?.nomor_rekening && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            copyRekening(
                                                                                group.rw?.id || idx,
                                                                                group.rw?.nomor_rekening!
                                                                            )
                                                                        }
                                                                        className="p-1 rounded-lg hover:bg-stone-100 text-stone-500 hover:text-stone-800 transition-colors cursor-pointer"
                                                                        title="Salin Nomor Rekening"
                                                                    >
                                                                        {copiedRekeningId === (group.rw?.id || idx) ? (
                                                                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                                                                        ) : (
                                                                            <Copy className="w-3.5 h-3.5" />
                                                                        )}
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-stone-500">Atas Nama:</span>
                                                            <span className="font-bold text-stone-800">
                                                                {group.rw?.atas_nama_rekening || '—'}
                                                            </span>
                                                        </div>
                                                        <div className="pt-2 border-t border-stone-100 flex justify-between items-center font-bold text-stone-700">
                                                            <span>Nominal Transfer untuk RW Ini:</span>
                                                            <span className="text-[#EE7358] font-extrabold text-sm">
                                                                Rp {group.subtotal.toLocaleString('id-ID')}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Upload Bukti Pembayaran untuk RW ini */}
                                                    <div className="space-y-1.5 pt-1">
                                                        <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-700">
                                                            Unggah Bukti Transfer untuk {group.rw?.nama}
                                                        </label>
                                                        <div className="flex items-center gap-3">
                                                            <input
                                                                type="file"
                                                                accept="image/*,application/pdf"
                                                                onChange={(e) =>
                                                                    handleFileChangeRw(
                                                                        group.rw?.id || idx,
                                                                        e.target.files ? e.target.files[0] : null
                                                                    )
                                                                }
                                                                className="w-full text-xs text-stone-500 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#2F6B4F] file:text-white hover:file:bg-[#17302B] cursor-pointer"
                                                            />
                                                        </div>
                                                        <p className="text-[10px] text-stone-400">
                                                            *Format JPG, PNG, atau PDF (maks. 2 MB). Dapat juga diunggah nanti di halaman detail pesanan.
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )
                                )}

                                {/* Rincian jika COD dipilih */}
                                {data.metode_pembayaran === 'COD' && (
                                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-1.5 leading-relaxed">
                                        <div className="font-bold flex items-center gap-1.5 text-emerald-800">
                                            <Banknote className="w-4 h-4" />
                                            <span>Pembayaran Tunai di Lokasi (COD)</span>
                                        </div>
                                        <p>
                                            Silakan siapkan uang pas sebesar <b>Rp {totalHarga.toLocaleString('id-ID')}</b> saat mengambil lele di kolam RW.
                                        </p>
                                        <p className="text-[11px] text-emerald-700 italic">
                                            *Admin RW akan langsung mengonfirmasi pembayaran Anda begitu lele diserahkan.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Kolom Kanan: Rincian Belanja & Konfirmasi */}
                        <div className="lg:col-span-5 space-y-6">
                            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-5">
                                <h2 className="font-bold text-lg text-[#17302B] flex items-center gap-2">
                                    <ShoppingBag className="w-5 h-5 text-[#2F6B4F]" />
                                    <span>Rincian Pesanan per RW</span>
                                </h2>

                                <div className="space-y-4">
                                    {itemsByRw.map((group, gIdx) => (
                                        <div
                                            key={group.rw?.id || gIdx}
                                            className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-2.5"
                                        >
                                            <div className="flex items-center justify-between pb-1.5 border-b border-stone-200">
                                                <span className="font-bold text-xs text-[#2F6B4F]">
                                                    {group.rw?.nama}
                                                </span>
                                                <span className="text-[11px] font-extrabold text-[#17302B]">
                                                    Rp {group.subtotal.toLocaleString('id-ID')}
                                                </span>
                                            </div>

                                            <div className="divide-y divide-stone-100">
                                                {group.items.map((item, itIdx) => (
                                                    <div
                                                        key={`${item.product_id}-${item.rw_id || itIdx}`}
                                                        className="py-2 flex items-center justify-between gap-3 text-xs"
                                                    >
                                                        <div className="flex-1">
                                                            <div className="font-bold text-stone-800">{item.nama}</div>
                                                            <div className="text-[11px] text-stone-500">
                                                                {item.harga_format} × {item.qty} ({Math.round(item.kg_per_unit * item.qty * 10) / 10} kg)
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-1.5">
                                                            <button
                                                                type="button"
                                                                onClick={() => updateQty(item.product_id, item.qty - 1, item.rw_id)}
                                                                className="w-5 h-5 rounded-full bg-white border border-stone-200 flex items-center justify-center font-bold text-stone-700 text-xs cursor-pointer"
                                                            >
                                                                -
                                                            </button>
                                                            <span className="font-bold text-xs w-4 text-center">{item.qty}</span>
                                                            <button
                                                                type="button"
                                                                onClick={() => updateQty(item.product_id, item.qty + 1, item.rw_id)}
                                                                className="w-5 h-5 rounded-full bg-white border border-stone-200 flex items-center justify-center font-bold text-stone-700 text-xs cursor-pointer"
                                                            >
                                                                +
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="p-4 rounded-2xl bg-[#F6F2EA] space-y-2 text-xs">
                                    <div className="flex justify-between text-stone-600">
                                        <span>Total Bobot Lele:</span>
                                        <span className="font-bold text-[#17302B]">{Math.round(totalKg * 10) / 10} kg</span>
                                    </div>
                                    <div className="flex justify-between text-stone-600">
                                        <span>Metode Bayar:</span>
                                        <span className="font-bold text-[#2F6B4F]">
                                            {data.metode_pembayaran === 'TRANSFER' ? 'Transfer Bank RW' : 'COD (Bayar di Tempat)'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-stone-600">
                                        <span>Jumlah RW Penyedia:</span>
                                        <span className="font-bold text-[#17302B]">
                                            {itemsByRw.length} Kelompok Kolam RW
                                        </span>
                                    </div>
                                    <div className="pt-2 border-t border-[#17302B]/10 flex justify-between items-center text-sm font-bold">
                                        <span className="text-[#17302B]">Total Seluruh Tagihan:</span>
                                        <span className="text-xl font-extrabold text-[#2F6B4F]">
                                            Rp {totalHarga.toLocaleString('id-ID')}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
                                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                    <span>
                                        Pesanan akan disiapkan oleh kelompok kolam RW setelah pesanan dikonfirmasi oleh Admin RW masing-masing.
                                    </span>
                                </div>

                                {!isLoggedIn ? (
                                    <div className="space-y-3">
                                        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                                            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                            <span>
                                                Anda sedang melihat keranjang sebagai tamu. Masuk ke akun Anda untuk menyelesaikan checkout & pemesanan lele.
                                            </span>
                                        </div>
                                        <Link
                                            href={route('login')}
                                            className="w-full py-4 px-6 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-xl transition-all active:scale-95 text-center"
                                        >
                                            <span>Masuk untuk Melanjutkan Checkout</span>
                                            <ArrowRight className="w-5 h-5" />
                                        </Link>
                                    </div>
                                ) : (
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full py-4 px-6 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-xl transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                                    >
                                        <span>
                                            {processing
                                                ? 'Memproses Pesanan...'
                                                : itemsByRw.length > 1
                                                ? `Buat ${itemsByRw.length} Pesanan Sekarang`
                                                : 'Buat Pesanan Sekarang'}
                                        </span>
                                        <ArrowRight className="w-5 h-5" />
                                    </button>
                                )}

                                <div className="flex items-center justify-center gap-2 text-xs text-stone-500 font-medium">
                                    <ShieldCheck className="w-4 h-4 text-[#2F6B4F]" />
                                    <span>Konfirmasi Pembayaran Terverifikasi Manual oleh Admin RW</span>
                                </div>
                            </div>
                        </div>
                    </form>
                )}
            </main>

            <Footer className="hidden md:block" />
        </div>
    );
}
