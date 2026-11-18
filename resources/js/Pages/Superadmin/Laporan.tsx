import { Head } from '@inertiajs/react';
import SuperadminLayout from '@/Layouts/SuperadminLayout';
import {
    BarChart3,
    FileSpreadsheet,
    Download,
    TrendingUp,
    ShoppingBag,
    CheckCircle,
    Building2,
    Warehouse,
} from 'lucide-react';

interface RwStokItem {
    id: number;
    nama: string;
    alamat: string;
    is_active: boolean;
    total_stok_kg: number;
    total_dipesan_kg: number;
    total_tersedia_kg: number;
}

interface Props {
    ringkasan: {
        total_pendapatan: number;
        total_pesanan_selesai: number;
        total_pesanan_aktif: number;
        total_rw: number;
    };
    stok_rw: RwStokItem[];
}

export default function LaporanIndex({ ringkasan, stok_rw }: Props) {
    const formatRupiah = (angka: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(angka);
    };

    return (
        <SuperadminLayout>
            <Head title="Laporan & Rekap - Superadmin" />

            <div className="space-y-6 max-w-6xl">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <BarChart3 className="w-6 h-6 text-[#2F6B4F]" />
                            <h1 className="text-2xl font-black text-[#17302B]">Laporan & Rekap Penjualan</h1>
                        </div>
                        <p className="text-sm text-[#17302B]/70 mt-1">
                            Ringkasan performa penjualan dan inventaris stok lele di seluruh jaringan RW.
                        </p>
                    </div>

                    {/* Export Buttons */}
                    <div className="flex items-center gap-2">
                        <a
                            href={route('superadmin.reports.sales_csv')}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2F6B4F] text-white text-xs font-bold hover:bg-[#17302B] transition-all shadow-sm"
                        >
                            <Download className="w-4 h-4 text-[#8DBF6A]" />
                            Export Penjualan (.csv)
                        </a>
                        <a
                            href={route('superadmin.reports.stock_csv')}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#17302B]/15 text-[#17302B] text-xs font-bold hover:bg-[#F6F2EA] transition-all shadow-sm"
                        >
                            <FileSpreadsheet className="w-4 h-4 text-[#2F6B4F]" />
                            Export Stok RW (.csv)
                        </a>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-[#17302B]/10 shadow-sm">
                        <div className="flex items-center justify-between text-gray-500 mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider">Total Pendapatan</span>
                            <TrendingUp className="w-4 h-4 text-[#2F6B4F]" />
                        </div>
                        <div className="text-2xl font-black text-[#17302B]">
                            {formatRupiah(ringkasan.total_pendapatan)}
                        </div>
                        <div className="text-[11px] text-gray-400 mt-1">Dari pesanan terbayar & selesai</div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-[#17302B]/10 shadow-sm">
                        <div className="flex items-center justify-between text-gray-500 mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider">Pesanan Selesai</span>
                            <CheckCircle className="w-4 h-4 text-[#8DBF6A]" />
                        </div>
                        <div className="text-2xl font-black text-[#17302B]">
                            {ringkasan.total_pesanan_selesai}
                        </div>
                        <div className="text-[11px] text-gray-400 mt-1">Lele telah diambil pembeli</div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-[#17302B]/10 shadow-sm">
                        <div className="flex items-center justify-between text-gray-500 mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider">Pesanan Berjalan</span>
                            <ShoppingBag className="w-4 h-4 text-[#EE7358]" />
                        </div>
                        <div className="text-2xl font-black text-[#17302B]">
                            {ringkasan.total_pesanan_aktif}
                        </div>
                        <div className="text-[11px] text-gray-400 mt-1">Menunggu bayar / siap ambil</div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-[#17302B]/10 shadow-sm">
                        <div className="flex items-center justify-between text-gray-500 mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider">Total Kolam RW</span>
                            <Building2 className="w-4 h-4 text-[#2F6B4F]" />
                        </div>
                        <div className="text-2xl font-black text-[#17302B]">
                            {ringkasan.total_rw} RW
                        </div>
                        <div className="text-[11px] text-gray-400 mt-1">Jaringan operasional</div>
                    </div>
                </div>

                {/* Tabel Rekap Stok per RW */}
                <div className="bg-white rounded-2xl border border-[#17302B]/10 overflow-hidden shadow-sm">
                    <div className="p-4 bg-[#F6F2EA]/60 border-b border-[#17302B]/10 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Warehouse className="w-4 h-4 text-[#2F6B4F]" />
                            <h2 className="text-xs font-black uppercase tracking-wider text-[#17302B]">
                                Rekap Stok Seluruh Kolam RW
                            </h2>
                        </div>
                        <span className="text-xs text-gray-500">Live data dari database</span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-[#F6F2EA] text-[#17302B]/70 uppercase font-black tracking-wider text-[10px] border-b border-[#17302B]/10">
                                <tr>
                                    <th className="py-3 px-4">Nama RW & Alamat</th>
                                    <th className="py-3 px-4">Status RW</th>
                                    <th className="py-3 px-4 text-right">Stok Fisik (Kg)</th>
                                    <th className="py-3 px-4 text-right">Dipesan (Kg)</th>
                                    <th className="py-3 px-4 text-right">Tersedia (Kg)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#17302B]/5">
                                {stok_rw.map((rw) => (
                                    <tr key={rw.id} className="hover:bg-[#F6F2EA]/40 transition-colors">
                                        <td className="py-3 px-4">
                                            <div className="font-bold text-[#17302B] text-sm">{rw.nama}</div>
                                            <div className="text-gray-500 text-xs truncate max-w-sm">{rw.alamat}</div>
                                        </td>
                                        <td className="py-3 px-4">
                                            {rw.is_active ? (
                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#8DBF6A]/20 text-[#2F6B4F]">
                                                    Aktif
                                                </span>
                                            ) : (
                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
                                                    Nonaktif
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-3 px-4 text-right font-medium text-gray-700">
                                            {rw.total_stok_kg} kg
                                        </td>
                                        <td className="py-3 px-4 text-right font-medium text-amber-600">
                                            {rw.total_dipesan_kg} kg
                                        </td>
                                        <td className="py-3 px-4 text-right font-black text-[#2F6B4F] text-sm">
                                            {rw.total_tersedia_kg} kg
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
