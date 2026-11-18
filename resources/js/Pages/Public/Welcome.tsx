import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';
import Footer from '@/Components/Footer';
import CartDrawer from '@/Components/CartDrawer';
import FlashMessage from '@/Components/FlashMessage';
import PetaLeaflet from '@/Components/PetaLeaflet';
import { Product, Rw } from '@/types';
import { tambahKeKeranjang } from '@/Utils/cart';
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
    const [bukaKeranjang, setBukaKeranjang] = useState(false);
    const [lokasiInput, setLokasiInput] = useState('');
    const [lokasiDipilih, setLokasiDipilih] = useState<{ lat: number; lng: number } | null>(null);
    const [rwTerdekat, setRwTerdekat] = useState<Rw | null>(network_rws.data[0] || null);
    const [loadingCari, setLoadingCari] = useState(false);
    const [pesanLokasi, setPesanLokasi] = useState('');

    const daftarProduk = products.data || [];
    const daftarRw = network_rws.data || [];

    const deteksiLokasiUser = () => {
        if (!navigator.geolocation) {
            setPesanLokasi('Browser tidak mendukung pendeteksian lokasi otomatis.');
            return;
        }

        setLoadingCari(true);
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const lat = pos.coords.latitude;
                const lng = pos.coords.longitude;
                setLokasiDipilih({ lat, lng });
                setLokasiInput('Lokasi Saya Saat Ini');

                try {
                    const res = await fetch(`/api/rw-terdekat?lat=${lat}&lon=${lng}`);
                    const json = await res.json();
                    if (json.rw_terdekat && json.rw_terdekat.length > 0) {
                        setRwTerdekat(json.rw_terdekat[0]);
                        setPesanLokasi(`Ditemukan ${json.rw_terdekat.length} RW aktif di sekitar Anda!`);
                    } else {
                        setPesanLokasi('Belum ada RW aktif dalam radius terdekat.');
                    }
                } catch {
                    setPesanLokasi('Gagal memuat RW terdekat.');
                } finally {
                    setLoadingCari(false);
                }
            },
            () => {
                setLoadingCari(false);
                setPesanLokasi('Izin lokasi ditolak. Silakan gunakan titik pada peta jaringan.');
            }
        );
    };

    const handleTambahKeranjang = (produk: Product) => {
        tambahKeKeranjang(produk, 1);
        setBukaKeranjang(true);
    };

    // Data marker untuk peta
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
        description: `${rw.alamat} (Buka: ${rw.jam_pengambilan})`,
        badge: 'RW Aktif',
        isUser: false,
    }));

    if (lokasiDipilih) {
        petaMarkers.push({
            id: 'user-pin',
            latitude: lokasiDipilih.lat,
            longitude: lokasiDipilih.lng,
            title: 'Lokasi Anda',
            description: lokasiInput,
            badge: 'Anda di Sini',
            isUser: true,
        });
    }

    return (
        <div className="min-h-screen bg-[#F6F2EA] text-[#17302B] font-sans selection:bg-[#8DBF6A]/30">
            <Head title="Lele Segar Dekat dan Pasti — LeleKita" />

            <FlashMessage />
            <Navbar onBukaKeranjang={() => setBukaKeranjang(true)} />
            <CartDrawer isOpen={bukaKeranjang} onClose={() => setBukaKeranjang(false)} />

            {/* HERO SECTION */}
            <section className="relative overflow-hidden pt-8 pb-16 md:pt-14 md:pb-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                        {/* Left Column */}
                        <div className="lg:col-span-7 space-y-6">
                            {/* Eyebrow Pill */}
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#17302B]/10 shadow-xs">
                                <span className="w-2 h-2 rounded-full bg-[#EE7358] animate-ping" />
                                <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                                    Segar Hari Ini
                                </span>
                            </div>

                            {/* Headline */}
                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] text-[#17302B]">
                                Lele segar, <br />
                                <span className="text-[#2F6B4F]">dekat dan pasti.</span>
                            </h1>

                            {/* Subtitle */}
                            <p className="text-base sm:text-lg text-[#17302B]/75 leading-relaxed max-w-xl">
                                Pesan lele hidup atau lele bersih berkualitas langsung dari kolam bioflok RW terdekat di lingkungan Anda. Stok real-time, bayar mudah via Midtrans, ambil segar tanpa antre.
                            </p>

                            {/* Location Search Box */}
                            <div className="p-3 sm:p-4 bg-white rounded-3xl border border-[#17302B]/10 shadow-xl max-w-xl space-y-3">
                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                                    <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-[#F6F2EA]/60 rounded-2xl border border-stone-200">
                                        <MapPin className="w-5 h-5 text-[#2F6B4F] shrink-0" />
                                        <input
                                            type="text"
                                            value={lokasiInput}
                                            onChange={(e) => setLokasiInput(e.target.value)}
                                            placeholder="Tentukan lokasi pengambilan Anda..."
                                            className="w-full bg-transparent border-none p-0 text-sm font-medium text-[#17302B] placeholder:text-stone-400 focus:ring-0"
                                        />
                                    </div>

                                    <button
                                        onClick={deteksiLokasiUser}
                                        disabled={loadingCari}
                                        className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#EE7358] hover:bg-[#e45e41] text-white text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95 disabled:opacity-50"
                                    >
                                        <Navigation className="w-4 h-4" />
                                        <span>{loadingCari ? 'Mencari...' : 'Cari Stok'}</span>
                                    </button>
                                </div>

                                {pesanLokasi && (
                                    <p className="text-xs font-medium text-[#2F6B4F] px-2">{pesanLokasi}</p>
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
                                    sudah makan lele segar berkualitas
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Hero Visual Card */}
                        <div className="lg:col-span-5 relative">
                            <div className="relative bg-[#2F6B4F] rounded-3xl p-6 sm:p-8 text-white shadow-2xl overflow-hidden">
                                {/* Decorative badge */}
                                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold text-[#8DBF6A] mb-6">
                                    <span>Tersedia Sekarang</span>
                                    <span>·</span>
                                    <span className="text-white font-bold">{stats.total_stok_kg} kg lele segar</span>
                                </div>

                                {/* Graphic Representation of Fresh Fish / Pond */}
                                <div className="aspect-4/3 w-full bg-[#17302B]/50 rounded-2xl flex flex-col items-center justify-center p-6 text-center border border-white/10 relative overflow-hidden group">
                                    <div className="w-20 h-20 rounded-full bg-[#8DBF6A]/20 flex items-center justify-center text-4xl mb-4 group-hover:scale-110 transition-transform">
                                        🐟
                                    </div>
                                    <h3 className="font-bold text-lg text-white">Budidaya Bioflok RW</h3>
                                    <p className="text-xs text-white/70 max-w-xs mt-1">
                                        Air terfiltrasi, pakan standar nutrisi tinggi, dipanen langsung saat Anda memesan.
                                    </p>
                                    <div className="mt-4 flex items-center gap-2 text-xs font-medium text-[#8DBF6A]">
                                        <ShieldCheck className="w-4 h-4" />
                                        <span>Higienis & Tanpa Bau Lumpur</span>
                                    </div>
                                </div>

                                {/* Nearest RW Info Card Overlay */}
                                {rwTerdekat && (
                                    <div className="mt-6 p-4 rounded-2xl bg-white text-[#17302B] shadow-lg flex items-center justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-1.5 text-xs font-bold text-[#2F6B4F] uppercase tracking-wider">
                                                <MapPin className="w-3.5 h-3.5" />
                                                <span>RW Terdekat</span>
                                            </div>
                                            <h4 className="font-extrabold text-sm text-[#17302B] mt-0.5">
                                                {rwTerdekat.nama}
                                            </h4>
                                            <p className="text-xs text-stone-500 line-clamp-1">
                                                {rwTerdekat.alamat}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#8DBF6A]/20 text-[#2F6B4F]">
                                                Stok Aman
                                            </span>
                                            <a
                                                href="#jaringan-rw"
                                                className="w-8 h-8 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white flex items-center justify-center transition-colors shadow-sm"
                                            >
                                                <ArrowRight className="w-4 h-4" />
                                            </a>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* PANEN HARI INI (CATALOG) */}
            <section id="produk-segar" className="py-16 md:py-24 bg-white border-y border-[#17302B]/10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-12">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                                Produk Unggulan
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-black text-[#17302B] mt-1">
                                Panen Hari Ini
                            </h2>
                            <p className="text-sm text-stone-600 mt-2 max-w-lg">
                                Lele pilihan berkualitas dengan penimbangan akurat. Ditampung di kolam terdekat untuk menjaga kesegaran maksimal.
                            </p>
                        </div>

                        <a
                            href="#produk-segar"
                            className="inline-flex items-center gap-1 text-sm font-bold text-[#2F6B4F] hover:text-[#17302B] transition-colors"
                        >
                            <span>Semua Stok RW Tersedia</span>
                            <ArrowRight className="w-4 h-4" />
                        </a>
                    </div>

                    {/* Products Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {daftarProduk.map((produk) => (
                            <div
                                key={produk.id}
                                className="bg-[#F6F2EA] rounded-3xl p-6 border border-[#17302B]/10 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group"
                            >
                                <div>
                                    {/* Image / Graphic placeholder */}
                                    <div className="aspect-16/10 rounded-2xl bg-white border border-stone-200/60 flex flex-col items-center justify-center p-4 relative overflow-hidden mb-5">
                                        <span className="text-5xl group-hover:scale-110 transition-transform">🐟</span>
                                        {produk.label && (
                                            <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-[#EE7358] text-white shadow-xs">
                                                {produk.label}
                                            </span>
                                        )}
                                        <span className="absolute bottom-3 right-3 text-xs font-semibold px-2 py-0.5 rounded-full bg-[#8DBF6A]/20 text-[#2F6B4F]">
                                            Tersedia {produk.total_stok_tersedia} kg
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

                                    <button
                                        onClick={() => handleTambahKeranjang(produk)}
                                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#17302B] hover:bg-[#2F6B4F] text-white text-xs font-bold transition-all shadow-sm active:scale-95"
                                    >
                                        <ShoppingBag className="w-4 h-4" />
                                        <span>Tambah ke Keranjang +</span>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* DARI RW UNTUK RUMAHMU (3 STEPS) */}
            <section id="cara-kerja" className="py-16 md:py-24 bg-[#F6F2EA]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-2xl mx-auto mb-16">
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
                        <div className="bg-white p-8 rounded-3xl border border-[#17302B]/10 shadow-sm relative space-y-4">
                            <span className="text-5xl font-black text-[#8DBF6A]">01</span>
                            <h3 className="text-xl font-black text-[#17302B]">Tentukan Lokasi</h3>
                            <p className="text-sm text-stone-600 leading-relaxed">
                                Masukkan alamat atau gunakan GPS Anda. Algoritma kami langsung menghitung jarak ke setiap RW aktif dan mencarikan stok terdekat.
                            </p>
                        </div>

                        {/* Step 02 */}
                        <div className="bg-white p-8 rounded-3xl border border-[#17302B]/10 shadow-sm relative space-y-4">
                            <span className="text-5xl font-black text-[#8DBF6A]">02</span>
                            <h3 className="text-xl font-black text-[#17302B]">Pilih Ikan Segar</h3>
                            <p className="text-sm text-stone-600 leading-relaxed">
                                Tentukan produk lele segar pilihan Anda. Sistem mengalokasikan stok secara real-time dan menguncinya agar tidak keduluan pembeli lain.
                            </p>
                        </div>

                        {/* Step 03 */}
                        <div className="bg-white p-8 rounded-3xl border border-[#17302B]/10 shadow-sm relative space-y-4">
                            <span className="text-5xl font-black text-[#8DBF6A]">03</span>
                            <h3 className="text-xl font-black text-[#17302B]">Bayar via Midtrans & Ambil</h3>
                            <p className="text-sm text-stone-600 leading-relaxed">
                                Bayar aman lewat QRIS, VA, atau e-Wallet via Midtrans Snap. Ambil di titik RW pilihan Anda. Jika stok dialihkan oleh admin RW, Anda akan menerima notifikasi langsung.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* JARINGAN LELEKITA (DARK GREEN SECTION WITH INTERACTIVE MAP) */}
            <section id="jaringan-rw" className="py-16 md:py-24 bg-[#17302B] text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                        {/* Left Column */}
                        <div className="lg:col-span-5 space-y-6">
                            <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                                Jaringan RW Aktif
                            </span>
                            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                                Kolam lele warga, <br />
                                <span className="text-[#8DBF6A]">terhubung satu jaringan.</span>
                            </h2>
                            <p className="text-sm sm:text-base text-white/70 leading-relaxed">
                                Setiap RW mencatat titik lokasi dan stok fisik secara berkala melalui stock opname. Jika stok di RW terdekat habis, sistem secara otomatis mengalokasikan ke RW berikutnya, atau admin RW dapat menggeser titik pengambilan dengan alasan yang tercatat.
                            </p>

                            <div className="space-y-3 pt-2">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-[#8DBF6A]/20 flex items-center justify-center text-[#8DBF6A]">
                                        <CheckCircle className="w-4 h-4" />
                                    </div>
                                    <span className="text-sm font-semibold text-white/90">
                                        {stats.total_rw_aktif} RW aktif terverifikasi di Jabodetabek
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
                                        Notifikasi instan jika titik pengambilan digeser
                                    </span>
                                </div>
                            </div>

                            <div className="pt-4">
                                <button
                                    onClick={deteksiLokasiUser}
                                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#8DBF6A] hover:bg-[#7cb059] text-[#17302B] text-sm font-bold shadow-lg transition-all active:scale-95"
                                >
                                    <Navigation className="w-4 h-4" />
                                    <span>Cari RW Terdekat Saya</span>
                                </button>
                            </div>
                        </div>

                        {/* Right Column: Leaflet Map */}
                        <div className="lg:col-span-7">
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

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-center text-xs">
                                    {daftarRw.slice(0, 4).map((rw) => (
                                        <div key={rw.id} className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                                            <div className="font-bold text-white truncate">{rw.nama}</div>
                                            <div className="text-[11px] text-white/60 truncate mt-0.5">{rw.alamat}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}
