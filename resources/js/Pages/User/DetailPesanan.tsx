import { Head, Link, router } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';
import Footer from '@/Components/Footer';
import FlashMessage from '@/Components/FlashMessage';
import PetaLeaflet from '@/Components/PetaLeaflet';
import { Order } from '@/types';
import {
    MapPin,
    Calendar,
    Phone,
    Clock,
    CreditCard,
    CheckCircle2,
    AlertCircle,
    ArrowLeft,
    RefreshCw,
    ShieldAlert,
} from 'lucide-react';
import { useState } from 'react';

declare global {
    interface Window {
        snap: any;
    }
}

interface DetailPesananProps {
    order: { data: Order };
    midtrans_client_key: string;
}

export default function DetailPesanan({ order }: DetailPesananProps) {
    const pesanan = order.data;
    const [loadingBayar, setLoadingBayar] = useState(false);

    const handleBayarMidtrans = () => {
        if (!pesanan.payment?.snap_token) {
            alert('Token pembayaran belum siap. Silakan muat ulang halaman.');
            return;
        }

        if (typeof window.snap === 'undefined') {
            alert('Midtrans Snap SDK sedang dimuat. Silakan tunggu beberapa detik dan coba lagi.');
            return;
        }

        setLoadingBayar(true);
        window.snap.pay(pesanan.payment.snap_token, {
            onSuccess: function (result: any) {
                setLoadingBayar(false);
                router.reload();
            },
            onPending: function (result: any) {
                setLoadingBayar(false);
                router.reload();
            },
            onError: function (result: any) {
                setLoadingBayar(false);
                router.reload();
            },
            onClose: function () {
                setLoadingBayar(false);
            },
        });
    };

    const handleBatalkan = () => {
        if (confirm('Apakah Anda yakin ingin membatalkan pesanan ini? Stok yang direservasi akan dilepaskan kembali.')) {
            router.post(route('user.orders.cancel', pesanan.id));
        }
    };

    // Siapkan marker peta
    const petaMarkers = (pesanan.allocations || []).map((alokasi) => ({
        id: `rw-${alokasi.id}`,
        latitude: alokasi.rw?.latitude || 0,
        longitude: alokasi.rw?.longitude || 0,
        title: alokasi.rw?.nama || 'RW Pengambilan',
        description: `${alokasi.rw?.alamat} (${alokasi.jumlah_kg} kg lele)`,
        badge: `${alokasi.jumlah_kg} kg`,
        isUser: false,
    }));

    if (pesanan.latitude && pesanan.longitude) {
        petaMarkers.push({
            id: 'user-coord',
            latitude: pesanan.latitude,
            longitude: pesanan.longitude,
            title: 'Lokasi Pemesan',
            description: pesanan.alamat_snapshot,
            badge: 'Anda di Sini',
            isUser: true,
        });
    }

    const isMenungguPembayaran = pesanan.status.value === 'MENUNGGU_PEMBAYARAN';

    return (
        <div className="min-h-screen bg-[#F6F2EA] text-[#17302B] font-sans">
            <Head title={`Pesanan ${pesanan.kode_pesanan} — LeleKita`} />

            <FlashMessage />
            <Navbar />

            <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
                {/* Back button */}
                <div className="mb-6">
                    <Link
                        href={route('user.orders.index')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2F6B4F] hover:text-[#17302B] transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kembali ke Riwayat Pesanan</span>
                    </Link>
                </div>

                {/* Header status */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl sm:text-3xl font-black text-[#17302B]">
                                {pesanan.kode_pesanan}
                            </h1>
                            <span
                                className={`text-xs font-bold px-3 py-1 rounded-full ${
                                    pesanan.status.value === 'SELESAI'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : pesanan.status.value === 'SIAP_DIAMBIL'
                                        ? 'bg-green-100 text-green-800 animate-pulse'
                                        : pesanan.status.value === 'DIBAYAR'
                                        ? 'bg-blue-100 text-blue-800'
                                        : pesanan.status.value === 'MENUNGGU_PEMBAYARAN'
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-rose-100 text-rose-800'
                                }`}
                            >
                                {pesanan.status.label}
                            </span>
                        </div>
                        <p className="text-xs text-stone-500 mt-1 flex items-center gap-2">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Dipesan pada: {pesanan.created_at}</span>
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        {isMenungguPembayaran && (
                            <>
                                <button
                                    onClick={handleBatalkan}
                                    className="px-4 py-2.5 rounded-full border border-stone-300 hover:border-rose-400 text-stone-700 hover:text-rose-600 text-xs font-bold transition-colors"
                                >
                                    Batalkan Pesanan
                                </button>
                                <button
                                    onClick={handleBayarMidtrans}
                                    disabled={loadingBayar}
                                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#EE7358] hover:bg-[#e45e41] text-white text-xs font-black shadow-lg transition-all active:scale-95 disabled:opacity-50"
                                >
                                    <CreditCard className="w-4 h-4" />
                                    <span>{loadingBayar ? 'Membuka Midtrans...' : 'Bayar Sekarang'}</span>
                                </button>
                            </>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Kolom Kiri: Titik Pengambilan RW (Inti Sistem) */}
                    <div className="lg:col-span-7 space-y-6">
                        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-6">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-bold text-[#17302B] flex items-center gap-2">
                                    <MapPin className="w-5 h-5 text-[#2F6B4F]" />
                                    <span>Titik Lokasi Pengambilan Lele</span>
                                </h2>
                                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#8DBF6A]/20 text-[#2F6B4F]">
                                    {pesanan.allocations?.length || 0} Titik RW
                                </span>
                            </div>

                            <p className="text-xs text-stone-600 leading-relaxed">
                                Lele hidup Anda disiapkan di kolam warga RW berikut. Harap membawa wadah atau ember saat mengambil.
                            </p>

                            {/* Daftar Alokasi Titik Pengambilan */}
                            <div className="space-y-4">
                                {pesanan.allocations?.map((alokasi, idx) => (
                                    <div
                                        key={alokasi.id}
                                        className="p-5 rounded-2xl bg-[#F6F2EA] border border-[#17302B]/10 space-y-3"
                                    >
                                        {/* Shifted alert notice */}
                                        {alokasi.dialihkan_dari_rw && (
                                            <div className="p-3 rounded-xl bg-amber-100/70 border border-amber-300 text-amber-900 text-xs flex items-start gap-2">
                                                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                                                <div>
                                                    <span className="font-bold">Pengalihan Lokasi oleh Admin RW:</span> Titik pengambilan digeser dari <b>{alokasi.dialihkan_dari_rw.nama}</b> ke <b>{alokasi.rw?.nama}</b> untuk menjamin stok lele terbaik Anda.
                                                    {alokasi.pickup_logs && alokasi.pickup_logs.length > 0 && (
                                                        <div className="mt-1 italic text-amber-800">
                                                            Alasan: "{alokasi.pickup_logs[alokasi.pickup_logs.length - 1].alasan}"
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <div className="text-xs font-bold text-[#2F6B4F] uppercase tracking-wider">
                                                    Titik Pengambilan #{idx + 1}
                                                </div>
                                                <h3 className="text-base font-extrabold text-[#17302B] mt-0.5">
                                                    {alokasi.rw?.nama}
                                                </h3>
                                                <p className="text-xs text-stone-600 mt-1">
                                                    {alokasi.rw?.alamat}
                                                </p>
                                            </div>

                                            <div className="text-right">
                                                <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-white text-[#17302B] shadow-xs">
                                                    {alokasi.jumlah_kg} kg lele
                                                </span>
                                                <div className="text-[11px] text-stone-500 mt-1">
                                                    ± {alokasi.jarak_km} km dari Anda
                                                </div>
                                            </div>
                                        </div>

                                        <div className="pt-2 border-t border-[#17302B]/10 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-600">
                                            <div className="flex items-center gap-1.5">
                                                <Clock className="w-3.5 h-3.5 text-[#2F6B4F]" />
                                                <span>Buka: {alokasi.rw?.jam_pengambilan}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Phone className="w-3.5 h-3.5 text-[#2F6B4F]" />
                                                <span>Kontak: {alokasi.rw?.kontak}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Peta Lokasi Leaflet */}
                            <div>
                                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                                    Peta Rute & Titik Pengambilan
                                </h4>
                                <PetaLeaflet
                                    markers={petaMarkers}
                                    className="h-64 sm:h-72 w-full rounded-2xl border border-stone-200"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Kolom Kanan: Rincian Produk & Pembayaran */}
                    <div className="lg:col-span-5 space-y-6">
                        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-5">
                            <h2 className="text-base font-bold text-[#17302B]">Item Produk</h2>

                            <div className="divide-y divide-stone-100">
                                {pesanan.items.map((it) => (
                                    <div key={it.id} className="py-3 flex justify-between items-center text-sm">
                                        <div>
                                            <div className="font-bold text-[#17302B]">{it.nama_produk}</div>
                                            <div className="text-xs text-stone-500 mt-0.5">
                                                {it.harga_satuan_format} × {it.qty} ({it.total_kg} kg)
                                            </div>
                                        </div>
                                        <div className="font-bold text-[#2F6B4F]">
                                            {it.subtotal_format}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="pt-4 border-t border-[#17302B]/10 space-y-2">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-stone-600">Status Pembayaran:</span>
                                    <span className="font-bold text-xs uppercase px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-800">
                                        {pesanan.payment?.status.label || 'Belum Dibayar'}
                                    </span>
                                </div>

                                {pesanan.payment?.metode && (
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-stone-600">Metode:</span>
                                        <span className="font-semibold text-xs text-stone-700">
                                            {pesanan.payment.metode.toUpperCase()}
                                        </span>
                                    </div>
                                )}

                                <div className="pt-3 border-t border-stone-100 flex justify-between items-center text-base font-bold">
                                    <span className="text-[#17302B]">Total Bayar:</span>
                                    <span className="text-2xl font-black text-[#2F6B4F]">
                                        {pesanan.total_harga_format}
                                    </span>
                                </div>
                            </div>

                            {isMenungguPembayaran && (
                                <button
                                    onClick={handleBayarMidtrans}
                                    disabled={loadingBayar}
                                    className="w-full py-4 px-6 rounded-full bg-[#EE7358] hover:bg-[#e45e41] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 disabled:opacity-50"
                                >
                                    <CreditCard className="w-4 h-4" />
                                    <span>{loadingBayar ? 'Membuka Midtrans...' : 'Bayar via Midtrans'}</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
