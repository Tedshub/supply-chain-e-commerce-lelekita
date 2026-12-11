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
    ringkasan_pesanan: {
        direservasi: number;
        dialihkan: number;
        siap_diambil: number;
        diambil: number;
        dibatalkan_refund: number;
    };
    pesanan_terbaru: { data: Order[] };
}

export default function Dashboard({ stats, ringkasan_pesanan, pesanan_terbaru }: SuperadminDashboardProps) {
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
                            Ringkasan seluruh jaringan RW, stok terpusat, performa transaksi pesanan, dan verifikasi pembayaran.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link
                            href={route('superadmin.reports.index')}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-stone-200 text-xs font-bold text-[#17302B] hover:border-[#2F6B4F] shadow-xs transition-colors"
                        >
                            <FileSpreadsheet className="w-3.5 h-3.5 text-[#2F6B4F]" />
                            <span>Rekap & Laporan Excel</span>
                        </Link>
                    </div>
                </div>

                {/* 5 Summary Tahapan Pesanan Lintas RW */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h2 className="text-lg font-bold text-[#17302B]">
                                Summary Tahapan Pesanan Lintas RW
                            </h2>
                            <p className="text-xs text-stone-500">
                                Pantau distribusi seluruh alokasi pesanan lele di semua titik kolam RW.
                            </p>
                        </div>
                        <Link
                            href={route('superadmin.orders.index')}
                            className="text-xs font-bold text-[#2F6B4F] hover:text-[#17302B] inline-flex items-center gap-1"
                        >
                            <span>Lihat Semua Pesanan</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                        <div className="bg-white p-5 rounded-3xl border border-[#17302B]/10 shadow-xs flex flex-col justify-between">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                                1. Direservasi
                            </div>
                            <div className="text-3xl font-black text-sky-900 mt-2">
                                {ringkasan_pesanan?.direservasi || 0}
                            </div>
                            <p className="text-[11px] text-stone-500 mt-2">
                                Menunggu verifikasi pembayaran / COD
                            </p>
                        </div>

                        <div className="bg-white p-5 rounded-3xl border border-[#17302B]/10 shadow-xs flex flex-col justify-between">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                                2. Dialihkan
                            </div>
                            <div className="text-3xl font-black text-amber-900 mt-2">
                                {ringkasan_pesanan?.dialihkan || 0}
                            </div>
                            <p className="text-[11px] text-stone-500 mt-2">
                                Dialihkan ke RW alternatif
                            </p>
                        </div>

                        <div className="bg-white p-5 rounded-3xl border border-[#17302B]/10 shadow-xs flex flex-col justify-between">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                                3. Siap Diambil
                            </div>
                            <div className="text-3xl font-black text-emerald-900 mt-2">
                                {ringkasan_pesanan?.siap_diambil || 0}
                            </div>
                            <p className="text-[11px] text-stone-500 mt-2">
                                Lele siap diambil di titik kolam
                            </p>
                        </div>

                        <div className="bg-white p-5 rounded-3xl border border-[#17302B]/10 shadow-xs flex flex-col justify-between">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-[#2F6B4F]">
                                4. Diambil
                            </div>
                            <div className="text-3xl font-black text-[#17302B] mt-2">
                                {ringkasan_pesanan?.diambil || 0}
                            </div>
                            <p className="text-[11px] text-stone-500 mt-2">
                                Selesai diserahkan ke pembeli
                            </p>
                        </div>

                        <div className="bg-white p-5 rounded-3xl border border-[#17302B]/10 shadow-xs flex flex-col justify-between col-span-2 sm:col-span-1">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
                                5. Dibatalkan / Refund
                            </div>
                            <div className="text-3xl font-black text-rose-900 mt-2">
                                {ringkasan_pesanan?.dibatalkan_refund || 0}
                            </div>
                            <p className="text-[11px] text-stone-500 mt-2">
                                Ditolak atau dana telah direfund
                            </p>
                        </div>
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
                            Terhubung sistem kolam RW terpadu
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
