import { useState, useMemo } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';
import Footer from '@/Components/Footer';
import CartDrawer from '@/Components/CartDrawer';
import FlashMessage from '@/Components/FlashMessage';
import PetaLeaflet from '@/Components/PetaLeaflet';
import GpsNotificationBanner from '@/Components/GpsNotificationBanner';
import { useUserLocation } from '@/Hooks/useUserLocation';
import { PageProps, Product, Rw } from '@/types';
import { tambahKeKeranjang } from '@/Utils/cart';
import {
    MapPin,
    ArrowLeft,
    Clock,
    Phone,
    ShoppingBag,
    CheckCircle2,
    CreditCard,
    ArrowRight,
    Navigation,
    Waves,
    Building2,
    ExternalLink,
    LocateFixed,
} from 'lucide-react';

interface DetailKatalogRWProps {
    rw: { data: Rw };
    products: { data: Product[] };
    other_rws: { data: Rw[] };
}

export default function DetailKatalogRW({ rw, products, other_rws }: DetailKatalogRWProps) {
    const { auth } = usePage<PageProps>().props;
    const isAdminOrSuperadmin = Boolean(
        auth.user && (auth.user.role === 'admin' || auth.user.role === 'superadmin')
    );

    const dataRw = rw.data;
    const daftarProduk = products.data || [];
    const daftarRwLain = other_rws.data || [];

    const [bukaKeranjang, setBukaKeranjang] = useState(false);

    // Sistem pengecekan perizinan & status GPS secara berkala dan reaktif
    const {
        location: userLocation,
        hasRealGps,
        isLoading: loadingLokasi,
        isDisconnected,
        permissionState,
        statusMessage: pesanLokasi,
        requestLocation: deteksiLokasiGps,
        setManualLocation,
    } = useUserLocation({
        authLocation:
            auth?.user?.latitude && auth?.user?.longitude
                ? { lat: Number(auth.user.latitude), lng: Number(auth.user.longitude) }
                : null,
    });

    // Hitung jarak user ke RW ini secara akurat
    const jarakKm = useMemo(() => {
        if (!hasRealGps) return null;

        const uLat = userLocation.lat;
        const uLng = userLocation.lng;

        const dLat = (dataRw.latitude - uLat) * (Math.PI / 180);
        const dLon = (dataRw.longitude - uLng) * (Math.PI / 180);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(uLat * (Math.PI / 180)) *
                Math.cos(dataRw.latitude * (Math.PI / 180)) *
                Math.sin(dLon / 2) *
                Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round(6371 * c * 10) / 10;
    }, [dataRw, userLocation, hasRealGps]);

    // Total stok tersedia di RW ini
    const totalStokRw = useMemo(() => {
        return (dataRw.stocks || []).reduce((sum, s) => sum + (s.stok_tersedia || 0), 0);
    }, [dataRw]);

    const handleTambahKeranjang = (produk: Product) => {
        if (isAdminOrSuperadmin) {
            return;
        }

        tambahKeKeranjang(produk, 1, {
            id: dataRw.id,
            nama: dataRw.nama,
            alamat: dataRw.alamat,
            kontak: dataRw.kontak,
            jam_pengambilan: dataRw.jam_pengambilan,
            nama_bank: dataRw.nama_bank || undefined,
            nomor_rekening: dataRw.nomor_rekening || undefined,
            atas_nama_rekening: dataRw.atas_nama_rekening || undefined,
        });
        setBukaKeranjang(true);
    };

    // Marker peta Leaflet
    const petaMarkers = useMemo(() => {
        const markers = [
            {
                id: `rw-${dataRw.id}`,
                latitude: dataRw.latitude,
                longitude: dataRw.longitude,
                title: dataRw.nama,
                description: `${dataRw.alamat} (Jam Operasional: ${dataRw.jam_pengambilan || '08:00 - 17:00 WIB'})`,
                badge: 'Titik Kolam RW',
                isUser: false,
            },
        ];

        if (hasRealGps) {
            markers.push({
                id: 'user-pin',
                latitude: userLocation.lat,
                longitude: userLocation.lng,
                title: 'Lokasi Sebenarnya Anda',
                description: 'Titik posisi Anda terhadap kolam RW',
                badge: isDisconnected ? 'Lokasi Terakhir' : 'Posisi Anda',
                isUser: true,
            });
        }

        return markers;
    }, [dataRw, userLocation, hasRealGps, isDisconnected]);

    return (
        <div className="min-h-screen bg-[#F6F2EA] text-[#17302B] font-sans selection:bg-[#8DBF6A]/30 pb-20 md:pb-0">
            <Head>
                <title>{`Katalog Lele Segar ${dataRw.nama} — Lele Kita Kembangarum`}</title>
                <meta
                    name="description"
                    content={`Pesan lele bioflok segar langsung dari ${dataRw.nama}, Kembangarum, Semarang Barat. Lokasi: ${dataRw.alamat}. Jam pengambilan: ${dataRw.jam_pengambilan || '08:00 - 17:00 WIB'}. Beli lele hidup atau lele bersih siap masak terdekat.`}
                />
                <meta
                    name="keywords"
                    content={`lele kita kembangarum, lele ${dataRw.nama}, lele segar kembangarum, lele semarang barat, kolam lele ${dataRw.nama}, lelekita kembangarum`}
                />
                <meta property="og:title" content={`Katalog Lele Segar ${dataRw.nama} — Lele Kita Kembangarum`} />
                <meta
                    property="og:description"
                    content={`Beli lele segar bioflok langsung dari kolam ${dataRw.nama}, Kelurahan Kembangarum, Semarang Barat. Alamat: ${dataRw.alamat}.`}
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
                onRecheck={deteksiLokasiGps}
                isLoading={loadingLokasi}
                message={pesanLokasi}
            />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">

                {/* Breadcrumb & Tombol Kembali */}
                <div className="mb-6">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-xs font-bold text-[#2F6B4F] hover:text-[#17302B] transition-colors bg-white px-4 py-2 rounded-full border border-stone-200 shadow-xs"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kembali ke Beranda & Semua Kolam</span>
                    </Link>
                </div>

                {/* Hero / Info Kolam RW Terpilih */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#17302B]/10 shadow-sm mb-12">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {/* Kolom Kiri: Profil & Jam Buka */}
                        <div className="lg:col-span-7 space-y-5">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-black bg-[#2F6B4F] text-white">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Kolam Bioflok RW Aktif</span>
                                </span>

                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#8DBF6A]/20 text-[#2F6B4F]">
                                    <MapPin className="w-3.5 h-3.5" />
                                    <span>
                                        {jarakKm !== null
                                            ? '± ' + jarakKm + ' km dari posisi Anda'
                                            : 'Menghitung jarak...'}
                                    </span>
                                </span>
                            </div>

                            <div>
                                <h1 className="text-3xl sm:text-4xl font-black text-[#17302B]">
                                    {dataRw.nama}
                                </h1>
                                <p className="text-sm text-stone-600 mt-2 leading-relaxed">
                                    {dataRw.alamat}
                                </p>
                            </div>

                            {/* Rincian Operasional & Kontak */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-stone-600">
                                <div className="p-3.5 rounded-2xl bg-[#F6F2EA] border border-stone-200/70 flex items-center gap-3">
                                    <Clock className="w-5 h-5 text-[#2F6B4F] shrink-0" />
                                    <div>
                                        <div className="font-bold text-stone-800">Jam Pengambilan:</div>
                                        <div className="text-stone-600">{dataRw.jam_pengambilan || '08:00 - 17:00 WIB'}</div>
                                    </div>
                                </div>

                                <div className="p-3.5 rounded-2xl bg-[#F6F2EA] border border-stone-200/70 flex items-center gap-3">
                                    <Phone className="w-5 h-5 text-[#2F6B4F] shrink-0" />
                                    <div>
                                        <div className="font-bold text-stone-800">Kontak Kolam (HP/WA):</div>
                                        <div className="text-stone-600 font-mono">{dataRw.kontak}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Informasi Rekening Bank RW untuk Transfer */}
                            {dataRw.nama_bank && (
                                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                                    <div className="font-bold flex items-center gap-1.5 text-emerald-800">
                                        <CreditCard className="w-4 h-4" />
                                        <span>Rekening Penerima Pembayaran RW:</span>
                                    </div>
                                    <p className="font-semibold">
                                        {dataRw.nama_bank} · <span className="font-mono">{dataRw.nomor_rekening}</span> (a.n {dataRw.atas_nama_rekening})
                                    </p>
                                </div>
                            )}

                            {/* Total Stok Kolam */}
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#17302B] text-white text-xs font-bold shadow-xs">
                                <Waves className="w-4 h-4 text-[#8DBF6A]" />
                                <span>Total Lele Tersedia:</span>
                                <span className="text-[#8DBF6A] font-black text-sm">{totalStokRw} kg</span>
                            </div>
                        </div>

                        {/* Kolom Kanan: Peta Titik Kolam RW */}
                        <div className="lg:col-span-5 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5 text-xs text-stone-600 font-bold uppercase tracking-wider">
                                    <LocateFixed className="w-3.5 h-3.5 text-[#2F6B4F]" />
                                    <span>Peta Titik Kolam & Anda</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={deteksiLokasiGps}
                                    disabled={loadingLokasi}
                                    className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#8DBF6A]/20 text-[#2F6B4F] hover:bg-[#8DBF6A]/40 transition-colors active:scale-95 disabled:opacity-50"
                                    title="Perbarui titik lokasi GPS Anda saat ini"
                                >
                                    <Navigation className={`w-3 h-3 ${loadingLokasi ? 'animate-spin' : ''}`} />
                                    <span>{loadingLokasi ? 'Mencari...' : 'Perbarui GPS'}</span>
                                </button>
                            </div>

                            {pesanLokasi && (
                                <p className="text-[11px] text-stone-500 italic px-0.5 leading-tight">
                                    {pesanLokasi}
                                </p>
                            )}

                            <PetaLeaflet
                                center={[dataRw.latitude, dataRw.longitude]}
                                markers={petaMarkers}
                                allowPickLocation={true}
                                onPilihTitik={(lat, lng) => {
                                    setManualLocation({ lat, lng });
                                }}
                                className="h-64 sm:h-72 w-full rounded-2xl border border-stone-200 overflow-hidden shadow-xs"
                            />

                            <p className="text-[10px] text-stone-400 text-center">
                                Tip: Klik titik pada peta jika ingin menandai posisi Anda secara manual.
                            </p>
                        </div>
                    </div>
                </div>

                {/* KATALOG PRODUK DI RW INI */}
                <div id="katalog-produk" className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-stone-200">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                                Panen Segar Hari Ini
                            </span>
                            <h2 className="text-2xl sm:text-3xl font-black text-[#17302B] mt-1">
                                Katalog Produk di {dataRw.nama}
                            </h2>
                            <p className="text-xs sm:text-sm text-stone-600 mt-1">
                                Pilih produk lele segar di bawah ini. Stok dialokasikan langsung dari kolam warga {dataRw.nama}.
                            </p>
                        </div>
                    </div>

                    {/* Notice Akun Admin / Superadmin */}
                    {isAdminOrSuperadmin && (
                        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium flex items-center gap-3 shadow-xs">
                            <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-900 font-bold flex items-center justify-center shrink-0 text-xs">!</span>
                            <span>
                                Anda sedang masuk sebagai <b>{auth.user?.role === 'admin' ? 'Admin RW' : 'Superadmin'}</b>. Penambahan produk ke keranjang dinonaktifkan karena pemesanan hanya dapat dilakukan oleh akun <b>Pembeli</b>.
                            </span>
                        </div>
                    )}

                    {/* Grid Produk */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                        {daftarProduk.map((produk) => {
                            // Cek stok produk ini di RW yang bersangkutan
                            const stokItem = dataRw.stocks?.find((s) => s.product_id === produk.id);
                            const stokDiRw = stokItem ? stokItem.stok_tersedia : 0;
                            const isTersedia = stokDiRw > 0;

                            return (
                                <div
                                    key={produk.id}
                                    className="bg-white rounded-3xl p-6 border border-[#17302B]/10 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group"
                                >
                                    <div>
                                        {/* Gambar Lele */}
                                        <div className="w-full h-48 sm:h-52 rounded-2xl bg-[#17302B] border border-stone-200/60 relative overflow-hidden mb-5">
                                            <img
                                                src="/lele.png"
                                                alt={produk.nama}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10 pointer-events-none" />

                                            {produk.label && (
                                                <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-[#EE7358] text-white shadow-sm z-10">
                                                    {produk.label}
                                                </span>
                                            )}

                                            {/* Badge Stok Spesifik RW */}
                                            <span
                                                className={`absolute bottom-3 right-3 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm z-10 backdrop-blur-md ${
                                                    isTersedia
                                                        ? 'bg-white/95 text-[#2F6B4F]'
                                                        : 'bg-rose-100 text-rose-700'
                                                }`}
                                            >
                                                {isTersedia
                                                    ? `Tersedia ${stokDiRw} kg di kolam ini`
                                                    : 'Stok Kolam Ini Habis'}
                                            </span>
                                        </div>

                                        <h3 className="text-xl font-extrabold text-[#17302B]">{produk.nama}</h3>
                                        <p className="text-xs text-stone-600 mt-2 line-clamp-2 leading-relaxed">
                                            {produk.deskripsi}
                                        </p>
                                    </div>

                                    <div className="mt-6 pt-4 border-t border-[#17302B]/10 flex items-center justify-between gap-4">
                                        <div>
                                            <div className="text-xs text-stone-500 font-medium">Harga / {produk.satuan}</div>
                                            <div className="text-xl font-black text-[#2F6B4F]">
                                                {produk.harga_format}
                                            </div>
                                        </div>

                                        {isAdminOrSuperadmin ? (
                                            <span
                                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl text-[11px] font-bold bg-stone-100 text-stone-500 border border-stone-200 cursor-not-allowed"
                                                title="Pemesanan hanya dapat dilakukan oleh akun Pembeli"
                                            >
                                                Mode {auth.user?.role === 'admin' ? 'Admin RW' : 'Superadmin'}
                                            </span>
                                        ) : (
                                            <button
                                                onClick={() => handleTambahKeranjang(produk)}
                                                disabled={!isTersedia}
                                                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-sm active:scale-95 ${
                                                    isTersedia
                                                        ? 'bg-[#17302B] hover:bg-[#2F6B4F] text-white cursor-pointer'
                                                        : 'bg-stone-300 text-stone-500 cursor-not-allowed opacity-60'
                                                }`}
                                            >
                                                <ShoppingBag className="w-4 h-4" />
                                                <span>{isTersedia ? 'Tambah ke Keranjang +' : 'Stok Habis'}</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Kolam RW Sekitar Lainnya (Pilihan Cepat) */}
                {daftarRwLain.length > 0 && (
                    <div className="mt-16 pt-10 border-t border-stone-200 space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-[#17302B]">
                                    Kolam RW Sekitar Lainnya
                                </h3>
                                <p className="text-xs text-stone-500 mt-0.5">
                                    Bandingkan jarak atau stok lele di kolam RW tetangga terdekat.
                                </p>
                            </div>
                            <Link
                                href="/"
                                className="text-xs font-bold text-[#2F6B4F] hover:underline"
                            >
                                Lihat Semua Kolam →
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {daftarRwLain.slice(0, 3).map((other) => (
                                <Link
                                    key={other.id}
                                    href={route('rw.catalog', other.id)}
                                    className="p-4 rounded-2xl bg-white border border-stone-200/80 hover:border-[#2F6B4F] hover:shadow-md transition-all flex flex-col justify-between group"
                                >
                                    <div>
                                        <div className="flex items-center justify-between text-xs text-stone-500 mb-1">
                                            <span className="font-semibold text-[#2F6B4F]">Kolam Bioflok</span>
                                            <span>Jam: {other.jam_pengambilan || '08:00 - 17:00 WIB'}</span>
                                        </div>
                                        <h4 className="font-extrabold text-sm text-[#17302B] group-hover:text-[#2F6B4F] transition-colors">
                                            {other.nama}
                                        </h4>
                                        <p className="text-[11px] text-stone-500 line-clamp-1 mt-0.5">
                                            {other.alamat}
                                        </p>
                                    </div>

                                    <div className="mt-3 pt-2 border-t border-stone-100 flex items-center justify-between text-xs font-bold text-[#2F6B4F]">
                                        <span>Buka Katalog Kolam</span>
                                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}
