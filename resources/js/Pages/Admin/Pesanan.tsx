import { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { OrderAllocation, Rw } from '@/types';
import {
    CheckCircle2,
    Truck,
    ArrowRightLeft,
    Clock,
    Phone,
    MapPin,
    AlertTriangle,
    X,
} from 'lucide-react';

interface PesananProps {
    allocations: {
        data: OrderAllocation[];
        links: any[];
    };
    rw_tujuan_list: { data: Rw[] };
    filter_status: string;
}

export default function Pesanan({ allocations, rw_tujuan_list, filter_status }: PesananProps) {
    const daftarAlokasi = allocations.data || [];
    const daftarRwTujuan = rw_tujuan_list.data || [];

    const [modalGeser, setModalGeser] = useState<OrderAllocation | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        rw_tujuan_id: '' as string | number,
        alasan: '',
    });

    const handleFilter = (status: string) => {
        router.get(route('admin.orders.index'), { status }, { preserveState: true });
    };

    const handleSiapDiambil = (alokasi: OrderAllocation) => {
        if (confirm(`Tandai alokasi lele ${alokasi.jumlah_kg} kg ini SIAP DIAMBIL oleh pembeli?`)) {
            router.post(route('admin.allocations.ready', alokasi.id));
        }
    };

    const handleSelesai = (alokasi: OrderAllocation) => {
        if (confirm(`Konfirmasi lele ${alokasi.jumlah_kg} kg ini SUDAH DIAMBIL pembeli? Stok fisik kolam akan otomatis dipotong.`)) {
            router.post(route('admin.allocations.complete', alokasi.id));
        }
    };

    const bukaModalGeser = (alokasi: OrderAllocation) => {
        setModalGeser(alokasi);
        reset();
    };

    const submitGeser = (e: React.FormEvent) => {
        e.preventDefault();
        if (!modalGeser) return;

        post(route('admin.allocations.shift', modalGeser.id), {
            onSuccess: () => {
                setModalGeser(null);
                reset();
            },
        });
    };

    return (
        <AdminLayout>
            <Head title="Kelola Pesanan & Titik Pengambilan — Admin RW" />

            <div className="space-y-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                            Operasional Pengambilan Lele
                        </span>
                        <h1 className="text-3xl font-black text-[#17302B] mt-1">
                            Pesanan Dialokasikan ke RW Ini
                        </h1>
                        <p className="text-sm text-stone-600 mt-1">
                            Konfirmasi kesiapan lele, selesaikan penyerahan, atau alihkan titik pengambilan ke RW lain bila perlu.
                        </p>
                    </div>

                    {/* Filter status */}
                    <div className="flex items-center gap-2">
                        {['', 'DIRESERVASI', 'SIAP_DIAMBIL', 'DIAMBIL'].map((st) => (
                            <button
                                key={st}
                                onClick={() => handleFilter(st)}
                                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                                    filter_status === st
                                        ? 'bg-[#17302B] text-white shadow-xs'
                                        : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
                                }`}
                            >
                                {st === '' ? 'Semua' : st.replace('_', ' ')}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Daftar Alokasi */}
                {daftarAlokasi.length === 0 ? (
                    <div className="bg-white p-12 rounded-3xl text-center border border-[#17302B]/10 text-stone-500 text-sm">
                        Tidak ada alokasi pesanan lele yang sesuai dengan filter ini.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {daftarAlokasi.map((alokasi) => (
                            <div
                                key={alokasi.id}
                                className="bg-white p-6 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-4"
                            >
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
                                    <div className="flex items-center gap-3">
                                        <span className="font-mono font-bold text-sm text-[#17302B]">
                                            Alokasi #{alokasi.id}
                                        </span>
                                        <span
                                            className={`text-xs font-bold px-3 py-0.5 rounded-full ${
                                                alokasi.status.value === 'DIAMBIL'
                                                    ? 'bg-emerald-100 text-emerald-800'
                                                    : alokasi.status.value === 'SIAP_DIAMBIL'
                                                    ? 'bg-green-100 text-green-800 animate-pulse'
                                                    : alokasi.status.value === 'DIRESERVASI'
                                                    ? 'bg-amber-100 text-amber-800'
                                                    : 'bg-stone-100 text-stone-800'
                                            }`}
                                        >
                                            {alokasi.status.label}
                                        </span>

                                        {alokasi.dialihkan_dari_rw && (
                                            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                                                Limpahan dari {alokasi.dialihkan_dari_rw.nama}
                                            </span>
                                        )}
                                    </div>

                                    <div className="text-xs text-stone-500">
                                        Dialokasikan oleh: <span className="font-semibold text-stone-700">{alokasi.dialokasikan_oleh}</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                                    <div>
                                        <div className="text-stone-500 font-medium">Produk & Jumlah:</div>
                                        <div className="text-base font-extrabold text-[#17302B] mt-0.5">
                                            {alokasi.product?.nama}
                                        </div>
                                        <div className="text-sm font-black text-[#2F6B4F]">
                                            {alokasi.jumlah_kg} kg lele segar
                                        </div>
                                    </div>

                                    <div>
                                        <div className="text-stone-500 font-medium">Jarak ke Pembeli:</div>
                                        <div className="font-bold text-[#17302B] mt-0.5">
                                            ± {alokasi.jarak_km} km
                                        </div>
                                        <div className="text-stone-500 mt-1">
                                            Status Pengambilan: {alokasi.status.label}
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex flex-wrap items-center justify-start md:justify-end gap-2 pt-2 md:pt-0">
                                        {alokasi.status.value === 'DIRESERVASI' && (
                                            <button
                                                onClick={() => handleSiapDiambil(alokasi)}
                                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2F6B4F] hover:bg-[#17302B] text-white font-bold text-xs shadow-xs transition-all active:scale-95"
                                            >
                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                                <span>Tandai Siap Diambil</span>
                                            </button>
                                        )}

                                        {alokasi.status.value === 'SIAP_DIAMBIL' && (
                                            <button
                                                onClick={() => handleSelesai(alokasi)}
                                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all active:scale-95"
                                            >
                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                                <span>Selesaikan Pengambilan</span>
                                            </button>
                                        )}

                                        {alokasi.can_be_shifted && (
                                            <button
                                                onClick={() => bukaModalGeser(alokasi)}
                                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-stone-300 hover:border-[#EE7358] text-stone-700 hover:text-[#EE7358] font-bold text-xs transition-colors"
                                            >
                                                <ArrowRightLeft className="w-3.5 h-3.5" />
                                                <span>Geser ke RW Lain</span>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Pickup logs if any */}
                                {alokasi.pickup_logs && alokasi.pickup_logs.length > 0 && (
                                    <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-xs space-y-1">
                                        <div className="font-bold text-stone-700">Riwayat Penggeseran Lokasi:</div>
                                        {alokasi.pickup_logs.map((log) => (
                                            <div key={log.id} className="text-stone-600">
                                                • Dari <b>{log.dari_rw}</b> ke <b>{log.ke_rw}</b> pada {log.waktu}: "{log.alasan}" (oleh {log.dilakukan_oleh})
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Modal Geser Lokasi */}
            {modalGeser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-stone-200 space-y-5">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <ArrowRightLeft className="w-5 h-5 text-[#EE7358]" />
                                <h3 className="font-bold text-lg text-[#17302B]">
                                    Geser Titik Pengambilan Lele
                                </h3>
                            </div>
                            <button
                                onClick={() => setModalGeser(null)}
                                className="p-1 text-stone-400 hover:text-stone-700 rounded-full"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1 leading-relaxed">
                            <div className="font-bold">Ketentuan Penggeseran Alokasi:</div>
                            <p>
                                Menggeser alokasi sebesar <b>{modalGeser.jumlah_kg} kg</b> lele ({modalGeser.product?.nama}).
                                Reservasi stok di RW ini akan dirilis dan dipindahkan ke RW tujuan yang memiliki stok mencukupi. Pembeli akan menerima notifikasi otomatis.
                            </p>
                        </div>

                        <form onSubmit={submitGeser} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                    Pilih RW Tujuan
                                </label>
                                <select
                                    value={data.rw_tujuan_id}
                                    onChange={(e) => setData('rw_tujuan_id', e.target.value)}
                                    className="w-full rounded-2xl border-stone-200 focus:border-[#2F6B4F] focus:ring-[#2F6B4F] text-sm"
                                    required
                                >
                                    <option value="">-- Pilih RW Aktif Pengganti --</option>
                                    {daftarRwTujuan.map((rw) => (
                                        <option key={rw.id} value={rw.id}>
                                            {rw.nama} — {rw.alamat}
                                        </option>
                                    ))}
                                </select>
                                {errors.rw_tujuan_id && (
                                    <p className="text-xs text-rose-600 font-semibold mt-1">{errors.rw_tujuan_id}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                    Alasan Pengalihan Lokasi (Wajib)
                                </label>
                                <textarea
                                    value={data.alasan}
                                    onChange={(e) => setData('alasan', e.target.value)}
                                    rows={3}
                                    placeholder="Contoh: Kolam bioflok sedang pembersihan berkala, dialihkan ke kolam RW terdekat..."
                                    className="w-full rounded-2xl border-stone-200 focus:border-[#2F6B4F] focus:ring-[#2F6B4F] text-sm"
                                    required
                                />
                                {errors.alasan && (
                                    <p className="text-xs text-rose-600 font-semibold mt-1">{errors.alasan}</p>
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setModalGeser(null)}
                                    className="px-5 py-2.5 rounded-full border border-stone-300 text-stone-700 font-bold text-xs"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-6 py-2.5 rounded-full bg-[#EE7358] hover:bg-[#e45e41] text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
                                >
                                    {processing ? 'Memindahkan...' : 'Konfirmasi Geser Lokasi'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
