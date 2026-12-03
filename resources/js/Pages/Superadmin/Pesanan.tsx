import { Head, router } from '@inertiajs/react';
import SuperadminLayout from '@/Layouts/SuperadminLayout';
import { Order, Rw } from '@/types';
import { Search, Filter, ShoppingBag, Eye, Calendar } from 'lucide-react';
import { useState } from 'react';

interface PesananIndexProps {
    orders: {
        data: Order[];
        links: any[];
    };
    rws: { data: Rw[] };
    filters: {
        status: string;
        rw_id: string;
        search: string;
    };
}

export default function PesananIndex({ orders, rws, filters }: PesananIndexProps) {
    const daftarPesanan = orders.data || [];
    const daftarRw = rws.data || [];

    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [rwId, setRwId] = useState(filters.rw_id || '');

    const handleApplyFilter = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('superadmin.orders.index'),
            { search, status, rw_id: rwId },
            { preserveState: true }
        );
    };

    return (
        <SuperadminLayout>
            <Head title="Semua Pesanan Lintas RW — Superadmin LeleKita" />

            <div className="space-y-8">
                <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                        Log Transaksi Nasional
                    </span>
                    <h1 className="text-3xl font-black text-[#17302B] mt-1">
                        Daftar Seluruh Pesanan
                    </h1>
                    <p className="text-sm text-stone-600 mt-1">
                        Pantau alokasi, status pembayaran, dan titik pengambilan lele dari seluruh RW.
                    </p>
                </div>

                {/* Filter bar */}
                <form
                    onSubmit={handleApplyFilter}
                    className="bg-white p-4 sm:p-6 rounded-3xl border border-[#17302B]/10 shadow-sm flex flex-col sm:flex-row items-center gap-3"
                >
                    <div className="flex-1 flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 w-full">
                        <Search className="w-4 h-4 text-stone-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari kode pesanan atau nama pembeli..."
                            className="bg-transparent border-none p-0 text-xs w-full focus:ring-0"
                        />
                    </div>

                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="rounded-2xl border-stone-200 text-xs w-full sm:w-auto"
                    >
                        <option value="">-- Semua Status --</option>
                        <option value="MENUNGGU_PEMBAYARAN">Menunggu Pembayaran</option>
                        <option value="DIBAYAR">Dibayar</option>
                        <option value="SIAP_DIAMBIL">Siap Diambil</option>
                        <option value="SELESAI">Selesai</option>
                        <option value="KEDALUWARSA">Kedaluwarsa</option>
                        <option value="DIBATALKAN">Dibatalkan</option>
                    </select>

                    <select
                        value={rwId}
                        onChange={(e) => setRwId(e.target.value)}
                        className="rounded-2xl border-stone-200 text-xs w-full sm:w-auto"
                    >
                        <option value="">-- Semua RW --</option>
                        {daftarRw.map((rw) => (
                            <option key={rw.id} value={rw.id}>
                                {rw.nama}
                            </option>
                        ))}
                    </select>

                    <button
                        type="submit"
                        className="px-5 py-2.5 rounded-2xl bg-[#17302B] hover:bg-[#2F6B4F] text-white text-xs font-bold w-full sm:w-auto shadow-xs"
                    >
                        Terapkan
                    </button>
                </form>

                {/* Table */}
                <div className="bg-white rounded-3xl border border-[#17302B]/10 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-[#F6F2EA] text-[#17302B] font-bold uppercase tracking-wider">
                                <tr>
                                    <th className="p-4">Kode Pesanan</th>
                                    <th className="p-4">Pembeli</th>
                                    <th className="p-4">Alokasi Titik RW</th>
                                    <th className="p-4">Total</th>
                                    <th className="p-4">Status Pesanan</th>
                                    <th className="p-4">Metode Pembayaran</th>
                                    <th className="p-4">Waktu</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                                {daftarPesanan.map((order) => (
                                    <tr key={order.id} className="hover:bg-stone-50">
                                        <td className="p-4 font-mono font-bold text-[#17302B]">
                                            {order.kode_pesanan}
                                        </td>
                                        <td className="p-4">
                                            {order.user ? (
                                                <>
                                                    <div className="font-semibold text-stone-800">{order.user.name}</div>
                                                    <div className="text-[11px] text-stone-500">{order.user.email}</div>
                                                </>
                                            ) : (
                                                <div className="font-semibold italic text-rose-600">Akun Telah Dihapus</div>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            {order.allocations?.map((a) => (
                                                <div key={a.id} className="font-medium text-stone-700">
                                                    • {a.rw ? a.rw.nama : <span className="italic text-rose-600">Akun penjual telah dihapus</span>} ({a.jumlah_kg} kg)
                                                    {a.dialihkan_dari_rw && (
                                                        <span className="text-[10px] text-amber-700 block">
                                                            (Dialihkan dari {a.dialihkan_dari_rw.nama})
                                                        </span>
                                                    )}
                                                </div>
                                            )) || '-'}
                                        </td>
                                        <td className="p-4 font-bold text-[#2F6B4F]">
                                            {order.total_harga_format}
                                        </td>
                                        <td className="p-4">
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
                                        <td className="p-4">
                                            <div className="font-semibold text-[11px] text-stone-700">
                                                {order.payment?.status.label || 'Belum Ada'}
                                            </div>
                                            {order.payment?.metode && (
                                                <div className="text-[10px] text-stone-400">
                                                    {order.payment.metode.toUpperCase()}
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-4 text-stone-500">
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
