import { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';
import Footer from '@/Components/Footer';
import FlashMessage from '@/Components/FlashMessage';
import CartDrawer from '@/Components/CartDrawer';
import { Order } from '@/types';
import { Package, Clock, ArrowRight, CheckCircle2, AlertCircle, ShoppingBag } from 'lucide-react';
import { ambilKeranjang, CartItem } from '@/Utils/cart';

interface PesananProps {
    orders: {
        data: Order[];
        links: any[];
    };
}

export default function Pesanan({ orders }: PesananProps) {
    const daftarPesanan = orders.data || [];
    const [bukaKeranjang, setBukaKeranjang] = useState(false);
    const [jumlahItemKeranjang, setJumlahItemKeranjang] = useState(0);

    const updateJumlahKeranjang = () => {
        const items = ambilKeranjang();
        const total = items.reduce((sum: number, item: CartItem) => sum + item.qty, 0);
        setJumlahItemKeranjang(total);
    };

    useEffect(() => {
        updateJumlahKeranjang();
        window.addEventListener('cart-updated', updateJumlahKeranjang);
        return () => window.removeEventListener('cart-updated', updateJumlahKeranjang);
    }, []);

    return (
        <div className="min-h-screen bg-[#F6F2EA] text-[#17302B] font-sans">
            <Head title="Pesanan Saya — LeleKita" />

            <FlashMessage />
            <Navbar onBukaKeranjang={() => setBukaKeranjang(prev => !prev)} onTutupKeranjang={() => setBukaKeranjang(false)} />
            <CartDrawer isOpen={bukaKeranjang} onClose={() => setBukaKeranjang(false)} />

            <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 pb-24 md:pb-16">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                            Riwayat Pembelian
                        </span>
                        <h1 className="text-3xl font-black text-[#17302B] mt-1">Pesanan Saya</h1>
                        <p className="text-sm text-stone-600 mt-1">
                            Pantau status lele segar dan titik RW tempat Anda mengambil pesanan.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setBukaKeranjang(true)}
                            className="relative inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#17302B]/15 hover:border-[#2F6B4F] text-[#17302B] hover:text-[#2F6B4F] text-xs font-bold shadow-xs transition-all cursor-pointer"
                            aria-label="Buka Keranjang"
                        >
                            <ShoppingBag className="w-4 h-4" />
                            <span>Keranjang</span>
                            {jumlahItemKeranjang > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 bg-[#EE7358] text-white font-black text-[10px] min-w-[20px] h-5 px-1.5 rounded-full flex items-center justify-center shadow-xs animate-pulse">
                                    {jumlahItemKeranjang}
                                </span>
                            )}
                        </button>

                        <a
                            href="/#kolam-rw"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white text-xs font-bold shadow-sm transition-all"
                        >
                            <ShoppingBag className="w-4 h-4" />
                            <span>Pesan Lele Lagi</span>
                        </a>
                    </div>
                </div>

                {daftarPesanan.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center border border-[#17302B]/10 max-w-md mx-auto shadow-sm">
                        <Package className="w-16 h-16 text-stone-300 mx-auto mb-4" />
                        <h2 className="text-lg font-bold text-[#17302B]">Belum Ada Pesanan</h2>
                        <p className="text-xs text-stone-500 mt-1 mb-6">
                            Anda belum pernah melakukan pemesanan lele segar.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                            <a
                                href="/#kolam-rw"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2F6B4F] hover:bg-[#17302B] text-white font-bold text-sm shadow-md transition-all"
                            >
                                <span>Mulai Belanja</span>
                                <ArrowRight className="w-4 h-4" />
                            </a>
                            <button
                                type="button"
                                onClick={() => setBukaKeranjang(true)}
                                className="relative inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-[#17302B]/15 text-[#17302B] font-bold text-sm shadow-sm hover:bg-[#F6F2EA] transition-all cursor-pointer"
                            >
                                <ShoppingBag className="w-4 h-4" />
                                <span>Buka Keranjang</span>
                                {jumlahItemKeranjang > 0 && (
                                    <span className="absolute -top-1.5 -right-1.5 bg-[#EE7358] text-white font-black text-[10px] min-w-[20px] h-5 px-1.5 rounded-full flex items-center justify-center shadow-xs">
                                        {jumlahItemKeranjang}
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {daftarPesanan.map((order) => (
                            <div
                                key={order.id}
                                className="bg-white p-6 rounded-3xl border border-[#17302B]/10 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
                            >
                                <div className="space-y-2">
                                    {(() => {
                                        const isCod = order.payment?.metode === 'COD';
                                        const isMenungguKonfirmasi =
                                            (order.payment?.status?.value === 'MENUNGGU_KONFIRMASI' || isCod) &&
                                            order.status.value === 'MENUNGGU_PEMBAYARAN';

                                        return (
                                            <div className="flex items-center gap-3">
                                                <span className="font-mono font-bold text-sm text-[#17302B]">
                                                    {order.kode_pesanan}
                                                </span>
                                                <span
                                                    className={`text-xs font-bold px-3 py-1 rounded-full ${
                                                        order.payment?.status?.value === 'REFUND'
                                                            ? 'bg-purple-100 text-purple-800'
                                                            : order.status.value === 'SELESAI'
                                                            ? 'bg-emerald-100 text-emerald-800'
                                                            : order.status.value === 'SIAP_DIAMBIL'
                                                            ? 'bg-green-100 text-green-800 animate-pulse'
                                                            : order.status.value === 'DIBAYAR'
                                                            ? 'bg-blue-100 text-blue-800'
                                                            : order.status.value === 'DIBATALKAN'
                                                            ? 'bg-rose-100 text-rose-800'
                                                            : isMenungguKonfirmasi
                                                            ? 'bg-amber-100 text-amber-800'
                                                            : order.status.value === 'MENUNGGU_PEMBAYARAN'
                                                            ? 'bg-amber-100 text-amber-800'
                                                            : 'bg-rose-100 text-rose-800'
                                                    }`}
                                                >
                                                    {order.payment?.status?.value === 'REFUND'
                                                        ? 'Dikembalikan (Refund)'
                                                        : order.status.value === 'DIBATALKAN'
                                                        ? 'Dibatalkan'
                                                        : isMenungguKonfirmasi
                                                        ? 'Menunggu Konfirmasi Penjual'
                                                        : order.status.label}
                                                </span>
                                            </div>
                                        );
                                    })()}

                                    <div className="text-xs text-stone-500">
                                        Dipesan pada: {order.created_at}
                                    </div>

                                    {/* Items preview */}
                                    <div className="text-sm font-semibold text-[#17302B]">
                                        {order.items.map((it) => `${it.nama_produk} (${it.qty}x)`).join(', ')}
                                    </div>

                                    {/* Allocations summary */}
                                    {order.allocations && order.allocations.length > 0 && (
                                        <div className="text-xs text-[#2F6B4F] font-medium flex flex-wrap items-center gap-1.5">
                                            <span>Ambil di:</span>
                                            <span className="font-bold">
                                                {order.allocations
                                                    .map((a) => a.rw?.nama || 'Akun penjual telah dihapus')
                                                    .join(' & ')}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center justify-between md:flex-col md:items-end gap-3 pt-4 md:pt-0 border-t md:border-t-0 border-stone-100">
                                    <div className="text-lg font-black text-[#2F6B4F]">
                                        {order.total_harga_format}
                                    </div>

                                    <Link
                                        href={route('user.orders.show', order.id)}
                                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white text-xs font-bold transition-all shadow-sm active:scale-95"
                                    >
                                        <span>Lihat Detail</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            <Footer className="hidden md:block" />
        </div>
    );
}
