import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { OrderAllocation, Rw } from '@/types';
import {
    Package,
    Clock,
    CheckCircle2,
    ArrowRight,
    TrendingUp,
    ShieldAlert,
    AlertCircle,
} from 'lucide-react';

interface AdminDashboardProps {
    rw: { data: Rw };
    ringkasan_stok: {
        stok_fisik: number;
        stok_dipesan: number;
        stok_tersedia: number;
    };
    ringkasan_pesanan: {
        menunggu: number;
        siap_diambil: number;
        selesai: number;
    };
    alokasi_terbaru: { data: OrderAllocation[] };
    mutasi_terbaru: any[];
}

export default function Dashboard({
    rw,
    ringkasan_stok,
    ringkasan_pesanan,
    alokasi_terbaru,
    mutasi_terbaru,
}: AdminDashboardProps) {
    const dataRw = rw.data;
    const daftarAlokasi = alokasi_terbaru.data || [];

    return (
        <AdminLayout>
            <Head title={`Dashboard Admin — ${dataRw.nama}`} />

            <div className="space-y-8">
                {/* Header */}
                <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                        Panel Pengelola Kolam
                    </span>
                    <h1 className="text-3xl font-black text-[#17302B] mt-1">
                        Dashboard {dataRw.nama}
                    </h1>
                    <p className="text-sm text-stone-600 mt-1">
                        {dataRw.alamat} · Jam Pengambilan: {dataRw.jam_pengambilan}
                    </p>
                </div>

                {/* KPI Cards: Stok & Pesanan */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {/* Stok Tersedia (Stok - Dipesan) */}
                    <div className="bg-white p-6 rounded-3xl border border-[#17302B]/10 shadow-sm relative overflow-hidden">
                        <div className="text-xs font-bold uppercase tracking-wider text-[#2F6B4F]">
                            Stok Tersedia (Siap Jual)
                        </div>
                        <div className="text-3xl font-black text-[#17302B] mt-2">
                            {ringkasan_stok.stok_tersedia} <span className="text-sm font-semibold text-stone-500">kg</span>
                        </div>
                        <p className="text-xs text-stone-500 mt-2">
                            Stok fisik ({ringkasan_stok.stok_fisik} kg) dikurangi stok aktif di-reserve ({ringkasan_stok.stok_dipesan} kg).
                        </p>
                    </div>

                    {/* Pesanan Siap Diambil */}
                    <div className="bg-white p-6 rounded-3xl border border-[#17302B]/10 shadow-sm">
                        <div className="text-xs font-bold uppercase tracking-wider text-[#EE7358]">
                            Perlu Disiapkan / Siap Diambil
                        </div>
                        <div className="text-3xl font-black text-[#EE7358] mt-2">
                            {ringkasan_pesanan.siap_diambil}{' '}
                            <span className="text-sm font-semibold text-stone-500">pesanan</span>
                        </div>
                        <p className="text-xs text-stone-500 mt-2">
                            Pembeli telah membayar dan lele siap diserahkan di titik kolam.
                        </p>
                    </div>

                    {/* Pesanan Selesai */}
                    <div className="bg-white p-6 rounded-3xl border border-[#17302B]/10 shadow-sm">
                        <div className="text-xs font-bold uppercase tracking-wider text-[#8DBF6A]">
                            Selesai Diambil
                        </div>
                        <div className="text-3xl font-black text-[#2F6B4F] mt-2">
                            {ringkasan_pesanan.selesai}{' '}
                            <span className="text-sm font-semibold text-stone-500">alokasi</span>
                        </div>
                        <p className="text-xs text-stone-500 mt-2">
                            Total pengambilan lele yang telah berhasil diselesaikan warga.
                        </p>
                    </div>
                </div>

                {/* Alokasi Pesanan Terbaru */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-[#17302B]">
                                Pesanan Masuk Terbaru ke RW Ini
                            </h2>
                            <p className="text-xs text-stone-500 mt-0.5">
                                Alokasi lele yang wajib disiapkan oleh pengelola kolam.
                            </p>
                        </div>

                        <Link
                            href={route('admin.orders.index')}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2F6B4F] hover:text-[#17302B]"
                        >
                            <span>Kelola Semua Pesanan</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    {daftarAlokasi.length === 0 ? (
                        <div className="text-center py-12 text-stone-400 text-xs">
                            Belum ada alokasi pesanan lele yang masuk saat ini.
                        </div>
                    ) : (
                        <div className="divide-y divide-stone-100">
                            {daftarAlokasi.map((alokasi) => (
                                <div
                                    key={alokasi.id}
                                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                >
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono font-bold text-sm text-[#17302B]">
                                                {alokasi.order_id} (Alokasi #{alokasi.id})
                                            </span>
                                            <span
                                                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                                                    alokasi.status.value === 'DIAMBIL'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : alokasi.status.value === 'SIAP_DIAMBIL'
                                                        ? 'bg-green-100 text-green-800'
                                                        : alokasi.status.value === 'DIRESERVASI'
                                                        ? 'bg-amber-100 text-amber-800'
                                                        : 'bg-stone-100 text-stone-800'
                                                }`}
                                            >
                                                {alokasi.status.label}
                                            </span>
                                        </div>
                                        <div className="text-xs text-stone-600 font-semibold">
                                            {alokasi.product?.nama} — {alokasi.jumlah_kg} kg
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Link
                                            href={route('admin.orders.index')}
                                            className="px-4 py-2 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white text-xs font-bold transition-all shadow-xs"
                                        >
                                            Kelola / Geser Lokasi
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Log Mutasi Stok Terbaru */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-4">
                    <h2 className="text-base font-bold text-[#17302B]">
                        Riwayat Mutasi Stok Kolam Terakhir
                    </h2>

                    {mutasi_terbaru.length === 0 ? (
                        <div className="text-center py-6 text-stone-400 text-xs">
                            Belum ada catatan mutasi stok.
                        </div>
                    ) : (
                        <div className="divide-y divide-stone-100 text-xs">
                            {mutasi_terbaru.map((m) => (
                                <div key={m.id} className="py-2.5 flex items-center justify-between">
                                    <div>
                                        <span className="font-bold uppercase text-[#2F6B4F] mr-2">
                                            {m.jenis}
                                        </span>
                                        <span className="text-stone-700">{m.catatan}</span>
                                    </div>
                                    <div className="font-mono font-bold text-[#17302B]">
                                        {m.jumlah > 0 ? `+${m.jumlah}` : m.jumlah} kg
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
