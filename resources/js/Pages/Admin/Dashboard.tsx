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
        direservasi: number;
        dialihkan: number;
        siap_diambil: number;
        diambil: number;
        dibatalkan_refund: number;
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
                        {dataRw.alamat} · Jam Pengambilan: {dataRw.jam_pengambilan || '08:00 - 17:00 WIB'}
                    </p>
                </div>

                {/* Ringkasan Stok Fisik */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-3xl border border-[#17302B]/10 shadow-sm relative overflow-hidden">
                        <div className="text-xs font-bold uppercase tracking-wider text-[#2F6B4F]">
                            Stok Tersedia (Siap Jual)
                        </div>
                        <div className="text-3xl font-black text-[#17302B] mt-2">
                            {ringkasan_stok.stok_tersedia} <span className="text-sm font-semibold text-stone-500">kg</span>
                        </div>
                        <p className="text-xs text-stone-500 mt-2">
                            Stok fisik ({ringkasan_stok.stok_fisik} kg) dikurangi reservasi aktif ({ringkasan_stok.stok_dipesan} kg).
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-[#17302B]/10 shadow-sm">
                        <div className="text-xs font-bold uppercase tracking-wider text-stone-600">
                            Total Stok Fisik Kolam
                        </div>
                        <div className="text-3xl font-black text-stone-800 mt-2">
                            {ringkasan_stok.stok_fisik} <span className="text-sm font-semibold text-stone-500">kg</span>
                        </div>
                        <p className="text-xs text-stone-500 mt-2">
                            Kapasitas lele hidup yang tercatat pada kolam RW ini.
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-[#17302B]/10 shadow-sm">
                        <div className="text-xs font-bold uppercase tracking-wider text-[#EE7358]">
                            Stok Sedang Direservasi
                        </div>
                        <div className="text-3xl font-black text-[#EE7358] mt-2">
                            {ringkasan_stok.stok_dipesan} <span className="text-sm font-semibold text-stone-500">kg</span>
                        </div>
                        <p className="text-xs text-stone-500 mt-2">
                            Lele yang sedang di-lock menunggu konfirmasi bayar / siap diambil.
                        </p>
                    </div>
                </div>

                {/* Ringkasan 5 Tahapan Pesanan RW */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h2 className="text-lg font-bold text-[#17302B]">
                                Summary Tahapan Alokasi Pesanan
                            </h2>
                            <p className="text-xs text-stone-500">
                                Pantau status operasional pesanan warga yang masuk ke RW Anda.
                            </p>
                        </div>
                        <Link
                            href={route('admin.orders.index')}
                            className="text-xs font-bold text-[#2F6B4F] hover:text-[#17302B] inline-flex items-center gap-1"
                        >
                            <span>Buka Manajemen Pesanan</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                        {/* 1. Direservasi */}
                        <Link
                            href={route('admin.orders.index', { status: 'DIRESERVASI' })}
                            className="bg-white p-5 rounded-3xl border border-[#17302B]/10 shadow-xs hover:border-[#17302B] transition-all flex flex-col justify-between"
                        >
                            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                                1. Direservasi
                            </div>
                            <div className="text-3xl font-black text-sky-900 mt-2">
                                {ringkasan_pesanan.direservasi}
                            </div>
                            <p className="text-[11px] text-stone-500 mt-2">
                                Menunggu verifikasi bukti bayar / COD
                            </p>
                        </Link>

                        {/* 2. Dialihkan */}
                        <Link
                            href={route('admin.orders.index', { status: 'DIALIHKAN' })}
                            className="bg-white p-5 rounded-3xl border border-[#17302B]/10 shadow-xs hover:border-[#17302B] transition-all flex flex-col justify-between"
                        >
                            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                                2. Dialihkan
                            </div>
                            <div className="text-3xl font-black text-amber-900 mt-2">
                                {ringkasan_pesanan.dialihkan}
                            </div>
                            <p className="text-[11px] text-stone-500 mt-2">
                                Digeser ke titik RW alternatif
                            </p>
                        </Link>

                        {/* 3. Siap Diambil */}
                        <Link
                            href={route('admin.orders.index', { status: 'SIAP_DIAMBIL' })}
                            className="bg-white p-5 rounded-3xl border border-[#17302B]/10 shadow-xs hover:border-[#17302B] transition-all flex flex-col justify-between"
                        >
                            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                                3. Siap Diambil
                            </div>
                            <div className="text-3xl font-black text-emerald-900 mt-2">
                                {ringkasan_pesanan.siap_diambil}
                            </div>
                            <p className="text-[11px] text-stone-500 mt-2">
                                Lele siap diserahkan ke warga
                            </p>
                        </Link>

                        {/* 4. Diambil */}
                        <Link
                            href={route('admin.orders.index', { status: 'DIAMBIL' })}
                            className="bg-white p-5 rounded-3xl border border-[#17302B]/10 shadow-xs hover:border-[#17302B] transition-all flex flex-col justify-between"
                        >
                            <div className="text-[11px] font-bold uppercase tracking-wider text-[#2F6B4F]">
                                4. Diambil
                            </div>
                            <div className="text-3xl font-black text-[#17302B] mt-2">
                                {ringkasan_pesanan.diambil}
                            </div>
                            <p className="text-[11px] text-stone-500 mt-2">
                                Selesai diserahkan ke pembeli
                            </p>
                        </Link>

                        {/* 5. Dibatalkan / Direfund */}
                        <Link
                            href={route('admin.orders.index', { status: 'DIBATALKAN_REFUND' })}
                            className="bg-white p-5 rounded-3xl border border-[#17302B]/10 shadow-xs hover:border-[#17302B] transition-all flex flex-col justify-between col-span-2 sm:col-span-1"
                        >
                            <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
                                5. Dibatalkan / Refund
                            </div>
                            <div className="text-3xl font-black text-rose-900 mt-2">
                                {ringkasan_pesanan.dibatalkan_refund}
                            </div>
                            <p className="text-[11px] text-stone-500 mt-2">
                                Ditolak atau dana telah direfund
                            </p>
                        </Link>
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
