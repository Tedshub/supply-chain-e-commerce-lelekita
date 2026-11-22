import { useState } from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import ExportReportModal from '@/Components/ExportReportModal';
import {
    BarChart3,
    FileSpreadsheet,
    Download,
    TrendingUp,
    ShoppingBag,
    CheckCircle,
    Warehouse,
    Clock,
    MapPin,
} from 'lucide-react';

interface StokItem {
    id: number;
    produk: string;
    stok_kg: number;
    stok_dipesan_kg: number;
    stok_tersedia: number;
    updated_at: string;
}

interface Props {
    rw: {
        id: number;
        nama: string;
        alamat: string;
        kontak: string;
        jam_pengambilan: string;
    };
    ringkasan: {
        total_pendapatan: number;
        total_pesanan_selesai: number;
        total_pesanan_aktif: number;
        total_stok_tersedia_kg: number;
    };
    ringkasan_status?: {
        direservasi: number;
        dialihkan: number;
        siap_diambil: number;
        diambil: number;
        dibatalkan_refund: number;
    };
    stok: StokItem[];
}

export default function AdminLaporanIndex({ rw, ringkasan, ringkasan_status, stok }: Props) {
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
            title: `Export Laporan Penjualan — ${rw.nama} (Excel)`,
            desc: `Pilih rentang tanggal transaksi penjualan di ${rw.nama} untuk diunduh dalam format file Microsoft Excel (.xls).`,
            url: route('admin.reports.sales_excel'),
        });
    };

    const bukaModalStok = () => {
        setModalExport({
            open: true,
            title: `Export Laporan Stok Kolam — ${rw.nama} (Excel)`,
            desc: `Pilih rentang tanggal riwayat pembaruan stok kolam ${rw.nama} untuk diunduh dalam format file Microsoft Excel (.xls).`,
            url: route('admin.reports.stock_excel'),
        });
    };

    return (
        <AdminLayout>
            <Head title={`Laporan & Rekap Penjualan — ${rw.nama}`} />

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
                            <h1 className="text-2xl font-black text-[#17302B]">
                                Laporan & Rekap Penjualan {rw.nama}
                            </h1>
                        </div>
                        <p className="text-sm text-[#17302B]/70 mt-1">
                            Ringkasan performa penjualan lele dan inventaris stok kolam bioflok khusus {rw.nama}.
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
                            <span>Export Penjualan RW (.xlsx)</span>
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

                {/* RW Info Card */}
                <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-stone-700">
                        <MapPin className="w-4 h-4 text-[#2F6B4F] shrink-0" />
                        <span className="font-bold text-[#17302B]">{rw.nama}:</span>
                        <span className="text-stone-500">{rw.alamat || 'Alamat belum diatur'}</span>
                    </div>
                    {rw.jam_pengambilan && (
                        <div className="flex items-center gap-1.5 text-stone-600 bg-[#F6F2EA] px-3 py-1 rounded-full border border-stone-200">
                            <Clock className="w-3.5 h-3.5 text-[#2F6B4F]" />
                            <span>Jam Layanan: <strong>{rw.jam_pengambilan || '08:00 - 17:00 WIB'}</strong></span>
                        </div>
                    )}
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-[#17302B]/10 shadow-sm">
                        <div className="flex items-center justify-between text-gray-500 mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider">Pendapatan RW</span>
                            <TrendingUp className="w-4 h-4 text-[#2F6B4F]" />
                        </div>
                        <div className="text-2xl font-black text-[#17302B]">
                            {formatRupiah(ringkasan.total_pendapatan)}
                        </div>
                        <div className="text-[11px] text-gray-400 mt-1">Pesanan terbayar & selesai di {rw.nama}</div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-[#17302B]/10 shadow-sm">
                        <div className="flex items-center justify-between text-gray-500 mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider">Pesanan Selesai</span>
                            <CheckCircle className="w-4 h-4 text-[#8DBF6A]" />
                        </div>
                        <div className="text-2xl font-black text-[#17302B]">
                            {ringkasan.total_pesanan_selesai}
                        </div>
                        <div className="text-[11px] text-gray-400 mt-1">Lele telah diambil pembeli di titik RW</div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-[#17302B]/10 shadow-sm">
                        <div className="flex items-center justify-between text-gray-500 mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider">Pesanan Aktif</span>
                            <ShoppingBag className="w-4 h-4 text-[#EE7358]" />
                        </div>
                        <div className="text-2xl font-black text-[#17302B]">
                            {ringkasan.total_pesanan_aktif}
                        </div>
                        <div className="text-[11px] text-gray-400 mt-1">Menunggu bayar / siap diambil</div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-[#17302B]/10 shadow-sm">
                        <div className="flex items-center justify-between text-gray-500 mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider">Stok Tersedia</span>
                            <Warehouse className="w-4 h-4 text-[#2F6B4F]" />
                        </div>
                        <div className="text-2xl font-black text-[#2F6B4F]">
                            {ringkasan.total_stok_tersedia_kg} kg
                        </div>
                        <div className="text-[11px] text-gray-400 mt-1">Siap dipesan pembeli hari ini</div>
                    </div>
                </div>

                {/* Summary 5 Tahapan Status Pesanan RW */}
                {ringkasan_status && (
                    <div>
                        <h2 className="text-sm font-bold text-[#17302B] uppercase tracking-wider mb-3">
                            Distribusi Status Pesanan RW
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
                                <div className="text-[10px] text-stone-500 mt-0.5">Digeser ke RW lain</div>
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

                {/* Table Inventaris Stok RW */}
                <div className="bg-white rounded-2xl border border-[#17302B]/10 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Warehouse className="w-5 h-5 text-[#2F6B4F]" />
                            <h2 className="font-extrabold text-[#17302B] text-base">
                                Inventaris Stok Kolam {rw.nama}
                            </h2>
                        </div>
                        <span className="text-xs font-semibold text-gray-500">
                            {stok.length} Jenis Produk Lele
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#F6F2EA]/60 text-xs font-bold uppercase tracking-wider text-[#17302B]/70 border-b border-gray-100">
                                <tr>
                                    <th className="px-5 py-3">Produk Lele</th>
                                    <th className="px-5 py-3 text-right">Stok Fisik Kolam (Kg)</th>
                                    <th className="px-5 py-3 text-right">Stok Dipesan (Kg)</th>
                                    <th className="px-5 py-3 text-right">Stok Tersedia (Kg)</th>
                                    <th className="px-5 py-3 text-right">Terakhir Diperbarui</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 font-medium">
                                {stok.map((item) => (
                                    <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                                        <td className="px-5 py-3.5 font-bold text-[#17302B]">
                                            {item.produk}
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-mono text-gray-700">
                                            {item.stok_kg} kg
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-mono text-amber-700">
                                            {item.stok_dipesan_kg} kg
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-mono font-bold text-[#2F6B4F]">
                                            {item.stok_tersedia} kg
                                        </td>
                                        <td className="px-5 py-3.5 text-right text-xs text-stone-500">
                                            {item.updated_at}
                                        </td>
                                    </tr>
                                ))}
                                {stok.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-5 py-8 text-center text-gray-400 text-xs">
                                            Belum ada data stok lele di kolam {rw.nama}.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
