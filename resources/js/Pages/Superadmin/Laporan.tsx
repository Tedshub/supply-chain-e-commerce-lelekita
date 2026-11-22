import { useState } from 'react';
import { Head } from '@inertiajs/react';
import SuperadminLayout from '@/Layouts/SuperadminLayout';
import ExportReportModal from '@/Components/ExportReportModal';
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
    ringkasan_status?: {
        direservasi: number;
        dialihkan: number;
        siap_diambil: number;
        diambil: number;
        dibatalkan_refund: number;
    };
    stok_rw: RwStokItem[];
}

export default function LaporanIndex({ ringkasan, ringkasan_status, stok_rw }: Props) {
    const [modalExport, setModalExport] = useState<{
        open: boolean;
        title: string;
        desc: string;
        url: string;
    }>({
        open: false,
        title: '',
        desc: '',
        url: '',
    });

    const formatRupiah = (angka: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(angka);
    };

    const bukaModalPenjualan = () => {
        setModalExport({
            open: true,
            title: 'Export Laporan Penjualan (Excel)',
            desc: 'Pilih rentang tanggal transaksi penjualan untuk diunduh dalam format file Microsoft Excel (.xls).',
            url: route('superadmin.reports.sales_excel'),
        });
    };

    const bukaModalStok = () => {
        setModalExport({
            open: true,
            title: 'Export Laporan Stok Kolam RW (Excel)',
            desc: 'Pilih rentang tanggal pembaruan stok kolam RW untuk diunduh dalam format file Microsoft Excel (.xls).',
            url: route('superadmin.reports.stock_excel'),
        });
    };

    return (
        <SuperadminLayout>
            <Head title="Laporan & Rekap Penjualan — Superadmin" />

            {/* Modal Pilihan Rentang Tanggal Ekspor Excel */}
            <ExportReportModal
                isOpen={modalExport.open}
                onClose={() => setModalExport((prev) => ({ ...prev, open: false }))}
                title={modalExport.title}
                description={modalExport.desc}
                downloadUrl={modalExport.url}
            />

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
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={bukaModalPenjualan}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2F6B4F] text-white text-xs font-bold hover:bg-[#17302B] transition-all shadow-sm active:scale-95 cursor-pointer"
                        >
                            <Download className="w-4 h-4 text-[#8DBF6A]" />
                            <span>Export Penjualan (.xlsx)</span>
                        </button>
                        <button
                            type="button"
                            onClick={bukaModalStok}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#17302B]/15 text-[#17302B] text-xs font-bold hover:bg-[#F6F2EA] transition-all shadow-sm active:scale-95 cursor-pointer"
                        >
                            <FileSpreadsheet className="w-4 h-4 text-[#2F6B4F]" />
                            <span>Export Stok RW (.xlsx)</span>
                        </button>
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
                            <span className="text-xs font-bold uppercase tracking-wider">Pesanan Aktif</span>
                            <ShoppingBag className="w-4 h-4 text-[#EE7358]" />
                        </div>
                        <div className="text-2xl font-black text-[#17302B]">
                            {ringkasan.total_pesanan_aktif}
                        </div>
                        <div className="text-[11px] text-gray-400 mt-1">Menunggu bayar / siap ambil</div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-[#17302B]/10 shadow-sm">
                        <div className="flex items-center justify-between text-gray-500 mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider">Total RW Aktif</span>
                            <Building2 className="w-4 h-4 text-[#2F6B4F]" />
                        </div>
                        <div className="text-2xl font-black text-[#17302B]">
                            {ringkasan.total_rw}
                        </div>
                        <div className="text-[11px] text-gray-400 mt-1">Kelompok kolam terdaftar</div>
                    </div>
                </div>

                {/* Summary 5 Tahapan Status Pesanan Lintas RW */}
                {ringkasan_status && (
                    <div>
                        <h2 className="text-sm font-bold text-[#17302B] uppercase tracking-wider mb-3">
                            Distribusi Status Seluruh Pesanan Lintas RW
                        </h2>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                            <div className="bg-white p-4 rounded-2xl border border-[#17302B]/10 shadow-xs">
                                <span className="text-[11px] font-bold text-sky-700 uppercase">1. Direservasi</span>
                                <div className="text-2xl font-black text-sky-950 mt-1">{ringkasan_status.direservasi}</div>
                                <div className="text-[10px] text-stone-500 mt-0.5">Menunggu konfirmasi bayar</div>
                            </div>
                            <div className="bg-white p-4 rounded-2xl border border-[#17302B]/10 shadow-xs">
                                <span className="text-[11px] font-bold text-amber-700 uppercase">2. Dialihkan</span>
                                <div className="text-2xl font-black text-amber-950 mt-1">{ringkasan_status.dialihkan}</div>
                                <div className="text-[10px] text-stone-500 mt-0.5">Dialihkan ke RW lain</div>
                            </div>
                            <div className="bg-white p-4 rounded-2xl border border-[#17302B]/10 shadow-xs">
                                <span className="text-[11px] font-bold text-emerald-700 uppercase">3. Siap Diambil</span>
                                <div className="text-2xl font-black text-emerald-950 mt-1">{ringkasan_status.siap_diambil}</div>
                                <div className="text-[10px] text-stone-500 mt-0.5">Siap di titik kolam</div>
                            </div>
                            <div className="bg-white p-4 rounded-2xl border border-[#17302B]/10 shadow-xs">
                                <span className="text-[11px] font-bold text-[#2F6B4F] uppercase">4. Diambil</span>
                                <div className="text-2xl font-black text-[#17302B] mt-1">{ringkasan_status.diambil}</div>
                                <div className="text-[10px] text-stone-500 mt-0.5">Selesai diambil pembeli</div>
                            </div>
                            <div className="bg-white p-4 rounded-2xl border border-[#17302B]/10 shadow-xs col-span-2 sm:col-span-1">
                                <span className="text-[11px] font-bold text-rose-700 uppercase">5. Dibatalkan / Refund</span>
                                <div className="text-2xl font-black text-rose-950 mt-1">{ringkasan_status.dibatalkan_refund}</div>
                                <div className="text-[10px] text-stone-500 mt-0.5">Dibatalkan atau direfund</div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Table Ringkasan Stok per RW */}
                <div className="bg-white rounded-2xl border border-[#17302B]/10 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Warehouse className="w-5 h-5 text-[#2F6B4F]" />
                            <h2 className="font-extrabold text-[#17302B] text-base">Inventaris Stok Kolam Seluruh RW</h2>
                        </div>
                        <span className="text-xs font-semibold text-gray-500">
                            {stok_rw.length} Titik Kolam Terdata
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#F6F2EA]/60 text-xs font-bold uppercase tracking-wider text-[#17302B]/70 border-b border-gray-100">
                                <tr>
                                    <th className="px-5 py-3">Nama RW</th>
                                    <th className="px-5 py-3">Alamat</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3 text-right">Stok Fisik (Kg)</th>
                                    <th className="px-5 py-3 text-right">Dipesan (Kg)</th>
                                    <th className="px-5 py-3 text-right">Tersedia (Kg)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 font-medium">
                                {stok_rw.map((rw) => (
                                    <tr key={rw.id} className="hover:bg-gray-50/80 transition-colors">
                                        <td className="px-5 py-3.5 font-bold text-[#17302B]">
                                            {rw.nama}
                                        </td>
                                        <td className="px-5 py-3.5 text-xs text-gray-500 max-w-xs truncate">
                                            {rw.alamat}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span
                                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                                    rw.is_active
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : 'bg-stone-100 text-stone-600'
                                                }`}
                                            >
                                                {rw.is_active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-mono text-gray-700">
                                            {rw.total_stok_kg} kg
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-mono text-amber-700">
                                            {rw.total_dipesan_kg} kg
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-mono font-bold text-[#2F6B4F]">
                                            {rw.total_tersedia_kg} kg
                                        </td>
                                    </tr>
                                ))}
                                {stok_rw.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-5 py-8 text-center text-gray-400 text-xs">
                                            Belum ada data kolam RW yang terdaftar.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </SuperadminLayout>
    );
}
