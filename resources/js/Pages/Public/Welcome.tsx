import { useState, useMemo, useEffect } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import AOS from 'aos';
import 'aos/dist/aos.css';
import Navbar from '@/Components/Navbar';
import Footer from '@/Components/Footer';
import CartDrawer from '@/Components/CartDrawer';
import FlashMessage from '@/Components/FlashMessage';
import PetaLeaflet from '@/Components/PetaLeaflet';
import GpsNotificationBanner from '@/Components/GpsNotificationBanner';
import { useUserLocation } from '@/Hooks/useUserLocation';
import { Product, Rw, PageProps } from '@/types';
import {
    MapPin,
    ArrowRight,
    CheckCircle,
    ShoppingBag,
    ShieldCheck,
    Navigation,
    Clock,
    Phone,
    Users,
    ChevronDown,
    ChevronUp,
    Waves,
    Building2,
} from 'lucide-react';

interface WelcomeProps {
    products: { data: Product[] };
    stats: {
        total_stok_kg: number;
        total_rw_aktif: number;
        total_keluarga: number;
    };
    network_rws: { data: Rw[] };
}

export default function Welcome({ products, stats, network_rws }: WelcomeProps) {
    const { auth } = usePage<PageProps>().props;
    const isAdminOrSuperadmin = Boolean(
        auth.user && (auth.user.role === 'admin' || auth.user.role === 'superadmin')
    );

    const [bukaKeranjang, setBukaKeranjang] = useState(false);
    const [pesanLokasi, setPesanLokasi] = useState('');
    const [showAllRw, setShowAllRw] = useState(false);

    const daftarProduk = products.data || [];
    const daftarRw = network_rws.data || [];

    // Sistem pengecekan perizinan & deteksi GPS aktif secara otomatis
    const {
        location: lokasiDipilih,
        hasRealGps,
        isLoading: loadingLokasi,
        isDisconnected,
        permissionState,
        statusMessage: statusGpsMessage,
        requestLocation: deteksiLokasiUser,
    } = useUserLocation();

    // Inisialisasi AOS & Ambil RW terdekat setiap kali koordinat GPS diperbarui
    useEffect(() => {
        AOS.refresh();

        if (hasRealGps && lokasiDipilih) {
            const fetchRw = async () => {
                try {
                    const res = await fetch(
                        `/api/rw-terdekat?lat=${lokasiDipilih.lat}&lon=${lokasiDipilih.lng}`
                    );
                    const json = await res.json();
                    if (json.rw_terdekat && json.rw_terdekat.length > 0) {
                        setPesanLokasi(`Lokasi terdeteksi · ${json.rw_terdekat.length} kolam RW di sekitar Anda`);
                    } else {
                        setPesanLokasi('Lokasi GPS aktif');
                    }
                } catch {
                    setPesanLokasi('Lokasi GPS aktif');
                }
            };
            fetchRw();
        }
    }, [lokasiDipilih, hasRealGps]);

    // Urutkan RW dari yang terdekat dengan lokasi pengguna
    const sortedRws = useMemo(() => {
        const userLat = lokasiDipilih?.lat ?? -6.9922; // Acuan default Semarang / Kembangarum
        const userLng = lokasiDipilih?.lng ?? 110.3792;

        return [...daftarRw]
            .map((rw) => {
                const dLat = (rw.latitude - userLat) * (Math.PI / 180);
                const dLon = (rw.longitude - userLng) * (Math.PI / 180);
                const a =
                    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                    Math.cos(userLat * (Math.PI / 180)) *
                        Math.cos(rw.latitude * (Math.PI / 180)) *
                        Math.sin(dLon / 2) *
                        Math.sin(dLon / 2);
                const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                const dist = Math.round(6371 * c * 10) / 10;

                const totalStokRw = (rw.stocks || []).reduce(
                    (sum, s) => sum + (s.stok_tersedia || 0),
                    0
                );

                return {
                    ...rw,
                    jarak_km: dist,
                    total_stok_tersedia: Math.round(totalStokRw * 10) / 10,
                };
            })
            .sort((a, b) => (a.jarak_km ?? 0) - (b.jarak_km ?? 0));
    }, [daftarRw, lokasiDipilih]);

    // Jumlah kartu RW yang ditampilkan (default: 3 card terdekat, atau semua jika showAllRw)
    const displayedRws = showAllRw ? sortedRws : sortedRws.slice(0, 3);

    // Data marker untuk peta jaringan
    const petaMarkers: Array<{
        id: number | string;
        latitude: number;
        longitude: number;
        title: string;
        description?: string;
        badge?: string;
        isUser?: boolean;
    }> = daftarRw.map((rw) => ({
        id: rw.id,
        latitude: rw.latitude,
        longitude: rw.longitude,
        title: rw.nama,
        description: `${rw.alamat} (Buka: ${rw.jam_pengambilan || '08:00 - 17:00 WIB'})`,
        badge: 'RW Aktif',
        isUser: false,
    }));

    if (lokasiDipilih) {
        petaMarkers.push({
            id: 'user-pin',
            latitude: lokasiDipilih.lat,
            longitude: lokasiDipilih.lng,
            title: 'Lokasi Anda',
            description: 'Titik acuan pengambilan lele',
            badge: 'Anda di Sini',
            isUser: true,
        });
    }

    return (
        <div className="min-h-screen bg-[#F6F2EA] text-[#17302B] font-sans selection:bg-[#8DBF6A]/30 pb-20 md:pb-0">
            <Head>
                <title>Lele Kita Kembangarum — Lele Segar Bioflok Dekat & Pasti | LeleKita</title>
                <meta
                    name="description"
                    content="Lele Kita Kembangarum — Pusat pemesanan lele bioflok segar, lele konsumsi hidup, dan lele bersih siap masak langsung dari kelompok kolam warga RW Kelurahan Kembangarum, Semarang Barat. Jual lele terdekat, stok real-time, pesan online bayar di tempat (COD) atau transfer."
                />
                <meta
                    name="keywords"
                    content="lele kita kembangarum, lelekita kembangarum, lele kembangarum, lele kembangarum semarang, beli lele kembangarum, kolam lele kembangarum, lele segar semarang, jual lele semarang barat, lele bioflok terdekat, beli lele terdekat, pesan lele online, lele konsumsi segar, lele hidup, lele bersih siap masak, budidaya lele bioflok rw, lelekita, lele kita, supplier lele segar semarang"
                />
                <meta property="og:title" content="Lele Kita Kembangarum — Lele Segar Bioflok Dekat & Pasti | LeleKita" />
                <meta
                    property="og:description"
                    content="Lele Kita Kembangarum — Pesan lele bioflok segar berkualitas langsung dari kelompok kolam warga RW Kelurahan Kembangarum, Semarang Barat. Stok real-time, bayar via transfer bank atau COD di tempat."
                />
            </Head>

            <FlashMessage />
            <Navbar onBukaKeranjang={isAdminOrSuperadmin ? undefined : () => setBukaKeranjang((prev) => !prev)} onTutupKeranjang={() => setBukaKeranjang(false)} />
            {!isAdminOrSuperadmin && (
                <CartDrawer isOpen={bukaKeranjang} onClose={() => setBukaKeranjang(false)} />
            )}

            {/* Banner Notifikasi Status GPS Sticky di Bawah Navbar */}
            <GpsNotificationBanner
                hasRealGps={hasRealGps}
                isDisconnected={isDisconnected}
                permissionState={permissionState}
                onRecheck={deteksiLokasiUser}
                isLoading={loadingLokasi}
                message={statusGpsMessage}
            />

            {/* HERO SECTION */}
            <section className="relative overflow-hidden pt-8 pb-16 md:pt-14 md:pb-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                        {/* Left Column */}
                        <div className="lg:col-span-7 space-y-6" data-aos="fade-right" data-aos-duration="900">
                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] text-[#17302B]">
                                Lele segar, <br />
                                <span className="text-[#2F6B4F]">dekat dan pasti.</span>
                            </h1>

                            <p className="text-base sm:text-lg text-[#17302B]/75 leading-relaxed max-w-xl">
                                <strong>LeleKita</strong> menghubungkan Anda langsung dengan pembudidaya lele bioflok. Pesan lele hidup atau lele bersih berkualitas dengan stok real-time, pembayaran COD atau transfer, dan pengambilan segar tanpa antre.
                            </p>

                            {/* Tombol Kolam Terdekat & Status Lokasi */}
                            <div className="flex flex-wrap items-center gap-3.5 pt-1">
                                <a
                                    href="#kolam-rw"
                                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#EE7358] hover:bg-[#e45e41] text-white text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95"
                                >
                                    <MapPin className="w-4 h-4" />
                                    <span>Kolam Terdekat</span>
                                    <ArrowRight className="w-4 h-4" />
                                </a>

                                {loadingLokasi ? (
                                    <span className="text-xs font-semibold text-stone-600 flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-stone-200/80 shadow-xs">
                                        <Navigation className="w-3.5 h-3.5 text-[#EE7358] animate-spin shrink-0" />
                                        <span>Mencari GPS...</span>
                                    </span>
                                ) : hasRealGps && !isDisconnected ? (
                                    <span className="text-xs font-semibold text-[#2F6B4F] flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-stone-200/80 shadow-xs">
                                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                                        <span>{pesanLokasi || 'GPS Aktif · Lokasi Terdeteksi'}</span>
                                    </span>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={deteksiLokasiUser}
                                        className="text-xs font-semibold text-amber-800 flex items-center gap-2 bg-amber-50 hover:bg-amber-100 px-4 py-2.5 rounded-full border border-amber-200 shadow-xs transition-colors cursor-pointer"
                                        title="Klik untuk mengaktifkan izin GPS"
                                    >
                                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping shrink-0" />
                                        <span>GPS Nonaktif</span>
                                    </button>
                                )}
                            </div>

                            {/* Social Proof */}
                            <div className="flex items-center gap-4 pt-2">
                                <div className="flex -space-x-2">
                                    <div className="w-10 h-10 rounded-full border-2 border-white bg-[#2F6B4F] text-white font-bold text-xs flex items-center justify-center shadow-sm">
                                        AS
                                    </div>
                                    <div className="w-10 h-10 rounded-full border-2 border-white bg-[#EE7358] text-white font-bold text-xs flex items-center justify-center shadow-sm">
                                        RW
                                    </div>
                                    <div className="w-10 h-10 rounded-full border-2 border-white bg-[#8DBF6A] text-[#17302B] font-bold text-xs flex items-center justify-center shadow-sm">
                                        LK
                                    </div>
                                </div>
                                <div className="text-xs sm:text-sm text-[#17302B]/80 font-medium">
                                    <span className="font-bold text-[#17302B]">
                                        {stats.total_keluarga.toLocaleString('id-ID')}+ keluarga
                                    </span>{' '}
                                    sudah menikmati lele segar berkualitas
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Hero Visual Card (Hanya Menampilkan Total Kolam Terdaftar) */}
                        <div className="lg:col-span-5 relative" data-aos="fade-left" data-aos-duration="900" data-aos-delay="100">
                            <div className="relative rounded-3xl p-8 sm:p-10 text-white shadow-2xl overflow-hidden min-h-[380px] sm:min-h-[420px] flex flex-col justify-end border border-[#17302B]/10 group">
                                <div
                                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
                                    style={{ backgroundImage: "url('/lele.png')" }}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#17302B]/95 via-[#17302B]/50 to-black/30" />

                                <div className="relative z-10 space-y-2">
                                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold text-[#8DBF6A] border border-white/20 shadow-xs">
                                        <span className="w-2 h-2 rounded-full bg-[#8DBF6A] animate-pulse" />
                                        <span>Total Kolam Terdaftar</span>
                                    </div>
                                    <div className="text-5xl sm:text-6xl font-black text-white tracking-tight">
                                        {stats.total_rw_aktif}{' '}
                                        <span className="text-2xl sm:text-3xl font-extrabold text-[#8DBF6A]">
                                            Kolam RW
                                        </span>
                                    </div>
                                    <p className="text-xs sm:text-sm text-white/80 font-medium leading-relaxed">
                                        Total kolam bioflok warga yang aktif dan siap melayani pesanan lele segar Anda.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION 1: DAFTAR RW PENYEDIA LELE TERDEKAT */}
            <section id="kolam-rw" className="py-14 sm:py-20 bg-white border-y border-[#17302B]/10 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8 sm:mb-12" data-aos="fade-up">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                                Jaringan Titik Pengambilan Terdekat
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-black text-[#17302B] mt-1">
                                RW Penyedia Lele
                            </h2>
                            <p className="text-sm text-stone-600 mt-1 max-w-xl">
                                Diurutkan berdasarkan kolam bioflok yang paling dekat dengan lokasi Anda. Klik kolam untuk membuka <b>halaman detail katalog produk</b> khusus pada RW tersebut.
                            </p>
                        </div>

                        {sortedRws.length > 3 && (
                            <button
                                onClick={() => {
                                    setShowAllRw((prev) => !prev);
                                    setTimeout(() => AOS.refresh(), 100);
                                }}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#17302B]/15 hover:border-[#2F6B4F] text-xs font-bold text-[#17302B] hover:text-[#2F6B4F] shadow-xs transition-all active:scale-95"
                            >
                                <span>{showAllRw ? 'Tampilkan 3 Kolam Terdekat' : `Lihat Semua Kolam (${sortedRws.length} RW)`}</span>
                                {showAllRw ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </button>
                        )}
                    </div>

                    {/* Grid Kartu RW: Default 3 Card, atau semua saat "Lihat Semua Kolam" aktif */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {displayedRws.map((rw, idx) => (
                            <Link
                                key={rw.id}
                                href={route('rw.catalog', rw.id)}
                                data-aos="fade-up"
                                data-aos-delay={(idx % 3) * 100}
                                className="p-6 rounded-3xl bg-[#F6F2EA]/60 hover:bg-white border border-[#17302B]/10 hover:border-[#2F6B4F] hover:shadow-xl transition-all flex flex-col justify-between group"
                            >
                                <div>
                                    {/* Distance Badge */}
                                    <div className="flex items-center justify-between gap-2 mb-3">
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#8DBF6A]/20 text-[#2F6B4F]">
                                            <MapPin className="w-3.5 h-3.5" />
                                            <span>± {rw.jarak_km} km dari Anda</span>
                                        </span>

                                        <span className="text-[11px] font-bold text-[#EE7358] group-hover:translate-x-0.5 transition-transform">
                                            Buka Katalog →
                                        </span>
                                    </div>

                                    {/* RW Info */}
                                    <h3 className="text-xl font-extrabold text-[#17302B] group-hover:text-[#2F6B4F] transition-colors">
                                        {rw.nama}
                                    </h3>
                                    <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed mt-1">
                                        {rw.alamat}
                                    </p>

                                    <div className="mt-4 pt-3 border-t border-stone-200/60 grid grid-cols-1 gap-1.5 text-xs text-stone-500">
                                        <div className="flex items-center gap-2">
                                            <Clock className="w-3.5 h-3.5 text-[#2F6B4F] shrink-0" />
                                            <span>Jam Layanan: {rw.jam_pengambilan || '08:00 - 17:00 WIB'}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Phone className="w-3.5 h-3.5 text-[#2F6B4F] shrink-0" />
                                            <span>Kontak: {rw.kontak}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Bottom Info & Action */}
                                <div className="mt-5 pt-3 border-t border-stone-200/60 flex items-center justify-between">
                                    <div>
                                        <span className="text-[11px] text-stone-400 font-medium">Stok Kolam Ini:</span>
                                        <div className="text-sm font-black text-[#2F6B4F]">
                                            {rw.total_stok_tersedia} kg tersedia
                                        </div>
                                    </div>

                                    <div className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#17302B] group-hover:bg-[#2F6B4F] text-white shadow-xs transition-colors flex items-center gap-1">
                                        <span>Lihat Produk</span>
                                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Tombol Lihat Semua Kolam di Bawah Card jika belum diperluas */}
                    {sortedRws.length > 3 && !showAllRw && (
                        <div className="text-center mt-8" data-aos="fade-up">
                            <button
                                onClick={() => {
                                    setShowAllRw(true);
                                    setTimeout(() => AOS.refresh(), 100);
                                }}
                                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-white hover:bg-[#2F6B4F] text-[#17302B] hover:text-white border border-[#17302B]/15 hover:border-transparent font-extrabold text-sm shadow-md transition-all active:scale-95"
                            >
                                <span>Lihat Semua Kolam ({sortedRws.length} RW Penyedia)</span>
                                <ChevronDown className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* DARI RW UNTUK RUMAHMU (3 STEPS) */}
            <section id="cara-kerja" className="py-16 md:py-24 bg-[#F6F2EA] overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-2xl mx-auto mb-16" data-aos="fade-up">
                        <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                            Alur Pemesanan Cerdas
                        </span>
                        <h2 className="text-3xl sm:text-4xl font-black text-[#17302B] mt-1">
                            Dari RW, untuk Rumahmu
                        </h2>
                        <p className="text-sm text-stone-600 mt-2">
                            LeleKita menghubungkan pembeli dengan kolam warga terdekat secara otomatis dan transparan.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Step 01 */}
                        <div
                            data-aos="fade-up"
                            data-aos-delay="100"
                            className="bg-white p-8 rounded-3xl border border-[#17302B]/10 shadow-sm relative space-y-4"
                        >
                            <span className="text-5xl font-black text-[#8DBF6A]">01</span>
                            <h3 className="text-xl font-black text-[#17302B]">Tentukan Lokasi</h3>
                            <p className="text-sm text-stone-600 leading-relaxed">
                                Sistem langsung mendeteksi titik koordinat Anda. Algoritma kami secara otomatis menghitung jarak ke setiap RW aktif dan mencarikan kolam lele terdekat.
                            </p>
                        </div>

                        {/* Step 02 */}
                        <div
                            data-aos="fade-up"
                            data-aos-delay="200"
                            className="bg-white p-8 rounded-3xl border border-[#17302B]/10 shadow-sm relative space-y-4"
                        >
                            <span className="text-5xl font-black text-[#8DBF6A]">02</span>
                            <h3 className="text-xl font-black text-[#17302B]">Pilih Ikan Segar</h3>
                            <p className="text-sm text-stone-600 leading-relaxed">
                                Buka katalog kolam RW terdekat dan tentukan produk lele segar pilihan Anda. Stok dialokasikan secara real-time dan direservasi untuk Anda.
                            </p>
                        </div>

                        {/* Step 03: Pembayaran Transfer atau COD */}
                        <div
                            data-aos="fade-up"
                            data-aos-delay="300"
                            className="bg-white p-8 rounded-3xl border border-[#17302B]/10 shadow-sm relative space-y-4"
                        >
                            <span className="text-5xl font-black text-[#8DBF6A]">03</span>
                            <h3 className="text-xl font-black text-[#17302B]">Pembayaran Transfer atau COD</h3>
                            <p className="text-sm text-stone-600 leading-relaxed">
                                Pilih transfer langsung ke rekening bank RW terdekat atau bayar tunai di tempat (COD) saat mengambil lele segar di kolam. Pembayaran dikonfirmasi langsung oleh admin RW.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* JARINGAN LELEKITA (DARK GREEN SECTION WITH INTERACTIVE MAP) */}
            <section id="jaringan-rw" className="py-16 md:py-24 bg-[#17302B] text-white overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                        {/* Left Column */}
                        <div className="lg:col-span-5 space-y-6" data-aos="fade-right" data-aos-duration="900">
                            <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                                Jaringan RW Aktif
                            </span>
                            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                                Kolam lele warga, <br />
                                <span className="text-[#8DBF6A]">terhubung satu jaringan.</span>
                            </h2>
                            <p className="text-sm sm:text-base text-white/70 leading-relaxed">
                                Setiap RW mencatat titik lokasi dan stok fisik secara berkala melalui stock opname. Anda dapat memilih kolam RW yang paling dekat untuk mengambil lele segar berkualitas tanpa antre.
                            </p>

                            <div className="space-y-3 pt-2">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-[#8DBF6A]/20 flex items-center justify-center text-[#8DBF6A]">
                                        <CheckCircle className="w-4 h-4" />
                                    </div>
                                    <span className="text-sm font-semibold text-white/90">
                                        {stats.total_rw_aktif} RW aktif terverifikasi
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-[#8DBF6A]/20 flex items-center justify-center text-[#8DBF6A]">
                                        <CheckCircle className="w-4 h-4" />
                                    </div>
                                    <span className="text-sm font-semibold text-white/90">
                                        Pencatatan mutasi stok & stock opname transparan
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-[#8DBF6A]/20 flex items-center justify-center text-[#8DBF6A]">
                                        <CheckCircle className="w-4 h-4" />
                                    </div>
                                    <span className="text-sm font-semibold text-white/90">
                                        Katalog stok lele real-time di tiap kolam
                                    </span>
                                </div>
                            </div>

                            <div className="pt-4">
                                <a
                                    href="#kolam-rw"
                                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#8DBF6A] hover:bg-[#7cb059] text-[#17302B] text-sm font-bold shadow-lg transition-all active:scale-95"
                                >
                                    <Navigation className="w-4 h-4" />
                                    <span>Pilih Kolam RW Terdekat</span>
                                </a>
                            </div>
                        </div>

                        {/* Right Column: Leaflet Map */}
                        <div className="lg:col-span-7" data-aos="fade-left" data-aos-duration="900" data-aos-delay="100">
                            <div className="bg-white/10 backdrop-blur-md p-4 sm:p-6 rounded-3xl border border-white/20 shadow-2xl space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-white/80">
                                    <div className="flex items-center gap-2">
                                        <span className="w-3 h-3 rounded-full bg-[#2F6B4F] border border-white" />
                                        <span>Titik Kolam RW</span>
                                    </div>
                                    {lokasiDipilih && (
                                        <div className="flex items-center gap-2">
                                            <span className="w-3 h-3 rounded-full bg-[#EE7358] border border-white" />
                                            <span>Posisi Anda</span>
                                        </div>
                                    )}
                                    <span className="text-[#8DBF6A] font-bold">
                                        Real-Time Stock Synchronized
                                    </span>
                                </div>

                                <PetaLeaflet
                                    markers={petaMarkers}
                                    className="h-80 sm:h-96 w-full rounded-2xl overflow-hidden"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <Footer showNavigation={false} />
        </div>
    );
}
