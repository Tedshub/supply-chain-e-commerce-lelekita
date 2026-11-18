import { Head, Link } from '@inertiajs/react';
import SuperadminLayout from '@/Layouts/SuperadminLayout';
import { Order } from '@/types';
import {
    Network,
    ShoppingBag,
    CreditCard,
    Fish,
    ArrowRight,
    FileSpreadsheet,
} from 'lucide-react';

interface SuperadminDashboardProps {
    stats: {
        total_rw: number;
        total_rw_aktif: number;
        total_pengguna: number;
        total_produk: number;
        stok_fisik: number;
        stok_dipesan: number;
        stok_tersedia: number;
        total_pendapatan: number;
        total_pendapatan_format: string;
        total_pesanan: number;
    };
    pesanan_terbaru: { data: Order[] };
}

export default function Dashboard({ stats, pesanan_terbaru }: SuperadminDashboardProps) {
    const daftarPesanan = pesanan_terbaru.data || [];

    return (
        <SuperadminLayout>
            <Head title="Dashboard Pusat — Superadmin LeleKita" />

            <div className="space-y-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                            Pusat Kontrol Sistem
                        </span>
                        <h1 className="text-3xl font-black text-[#17302B] mt-1">
                            Dashboard Superadmin
                        </h1>
                        <p className="text-sm text-stone-600 mt-1">
                            Ringkasan seluruh jaringan RW, stok terpusat, performa pesanan, dan arus pembayaran Midtrans.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <a
                            href={route('superadmin.reports.sales_csv')}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-stone-200 text-xs font-bold text-[#17302B] hover:border-[#2F6B4F] shadow-xs transition-colors"
                        >
                            <FileSpreadsheet className="w-3.5 h-3.5 text-[#2F6B4F]" />
                            <span>Export Laporan CSV</span>
                        </a>
                    </div>
                </div>

                {/* Metric Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-white p-6 rounded-3xl border border-[#17302B]/10 shadow-sm">
                        <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
                            Total Pendapatan (Lunas)
                        </div>
                        <div className="text-2xl font-black text-[#2F6B4F] mt-2">
                            {stats.total_pendapatan_format}
                        </div>
                        <div className="text-xs text-stone-500 mt-1">
                            Dari {stats.total_pesanan} total transaksi
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-[#17302B]/10 shadow-sm">
                        <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
                            Stok Lele Siap Jual
                        </div>
                        <div className="text-2xl font-black text-[#17302B] mt-2">
                            {stats.stok_tersedia} <span className="text-sm font-semibold">kg</span>
                        </div>
                        <div className="text-xs text-stone-500 mt-1">
                            Fisik {stats.stok_fisik} kg · Di-reserve {stats.stok_dipesan} kg
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-[#17302B]/10 shadow-sm">
                        <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
                            Jaringan RW Aktif
                        </div>
                        <div className="text-2xl font-black text-[#EE7358] mt-2">
                            {stats.total_rw_aktif} <span className="text-sm font-semibold text-stone-500">/ {stats.total_rw} RW</span>
                        </div>
                        <div className="text-xs text-stone-500 mt-1">
                            Terhubung sistem bioflok terpadu
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-[#17302B]/10 shadow-sm">
                        <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
                            Katalog Produk
                        </div>
                        <div className="text-2xl font-black text-[#17302B] mt-2">
                            {stats.total_produk} <span className="text-sm font-semibold text-stone-500">varian</span>
                        </div>
                        <div className="text-xs text-stone-500 mt-1">
                            Total {stats.total_pengguna} akun pengguna terdaftar
                        </div>
                    </div>
                </div>

                {/* Pesanan Terbaru */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-[#17302B]">
                                Transaksi Pesanan Terbaru Lintas RW
                            </h2>
                            <p className="text-xs text-stone-500 mt-0.5">
                                Pantau pesanan dan alokasi yang berjalan secara real-time.
                            </p>
                        </div>

                        <Link
                            href={route('superadmin.orders.index')}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2F6B4F] hover:text-[#17302B]"
                        >
                            <span>Lihat Semua Pesanan</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-[#F6F2EA] text-[#17302B] font-bold uppercase tracking-wider">
                                <tr>
                                    <th className="p-3.5 rounded-l-xl">Kode Pesanan</th>
                                    <th className="p-3.5">Pembeli</th>
                                    <th className="p-3.5">Titik RW</th>
                                    <th className="p-3.5">Total Harga</th>
                                    <th className="p-3.5">Status Pesanan</th>
                                    <th className="p-3.5 rounded-r-xl">Waktu</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                                {daftarPesanan.map((order) => (
                                    <tr key={order.id} className="hover:bg-stone-50">
                                        <td className="p-3.5 font-mono font-bold text-[#17302B]">
                                            {order.kode_pesanan}
                                        </td>
                                        <td className="p-3.5">
                                            <div className="font-semibold text-stone-800">{order.user?.name}</div>
                                            <div className="text-[11px] text-stone-500">{order.user?.email}</div>
                                        </td>
                                        <td className="p-3.5">
                                            {order.allocations?.map((a) => a.rw?.nama).join(', ') || '-'}
                                        </td>
                                        <td className="p-3.5 font-bold text-[#2F6B4F]">
                                            {order.total_harga_format}
                                        </td>
                                        <td className="p-3.5">
                                            <span
                                                className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                                                    order.status.value === 'SELESAI'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : order.status.value === 'SIAP_DIAMBIL'
                                                        ? 'bg-green-100 text-green-800'
                                                        : order.status.value === 'DIBAYAR'
                                                        ? 'bg-blue-100 text-blue-800'
                                                        : order.status.value === 'MENUNGGU_PEMBAYARAN'
                                                        ? 'bg-amber-100 text-amber-800'
                                                        : 'bg-rose-100 text-rose-800'
                                                }`}
                                            >
                                                {order.status.label}
                                            </span>
                                        </td>
                                        <td className="p-3.5 text-stone-500">
                                            {order.created_at}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </SuperadminLayout>
    );
}
