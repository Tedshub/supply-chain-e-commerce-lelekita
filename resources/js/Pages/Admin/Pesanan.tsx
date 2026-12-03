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
    CreditCard,
    Banknote,
    FileText,
    ExternalLink,
    Check,
    XCircle,
    User,
    PackageCheck,
    AlertCircle,
} from 'lucide-react';

interface PesananProps {
    allocations: {
        data: OrderAllocation[];
        links: any[];
    };
    rw_tujuan_list: { data: Rw[] };
    filter_status: string;
    status_counts?: Record<string, number>;
}

export default function Pesanan({
    allocations,
    rw_tujuan_list,
    filter_status,
    status_counts,
}: PesananProps) {
    const daftarAlokasi = allocations.data || [];
    const daftarRwTujuan = rw_tujuan_list.data || [];

    // State modal-modal tahapan pesanan
    const [modalKonfirmasiBayar, setModalKonfirmasiBayar] = useState<OrderAllocation | null>(null);
    const [modalSiapDiambil, setModalSiapDiambil] = useState<OrderAllocation | null>(null);
    const [modalSelesai, setModalSelesai] = useState<OrderAllocation | null>(null);
    const [modalGeser, setModalGeser] = useState<OrderAllocation | null>(null);
    const [modalTolak, setModalTolak] = useState<OrderAllocation | null>(null);
    const [modalRefund, setModalRefund] = useState<OrderAllocation | null>(null);
    const [previewBuktiUrl, setPreviewBuktiUrl] = useState<string | null>(null);
    const [catatanTolak, setCatatanTolak] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        data: dataRefund,
        setData: setDataRefund,
        post: postRefund,
        processing: processingRefund,
        reset: resetRefund,
        errors: errorsRefund,
    } = useForm({
        bukti_refund: null as File | null,
        catatan_refund: '',
    });

    const submitRefund = (e: React.FormEvent) => {
        e.preventDefault();
        if (!modalRefund) return;
        postRefund(route('admin.allocations.refund', modalRefund.id), {
            forceFormData: true,
            onSuccess: () => {
                setModalRefund(null);
                resetRefund();
            },
        });
    };

    const { data, setData, post, processing, errors, reset } = useForm({
        rw_tujuan_id: '' as string | number,
        alasan: '',
    });

    const handleFilter = (status: string) => {
        router.get(route('admin.orders.index'), { status }, { preserveState: true });
    };

    // 1. Eksekusi Konfirmasi Pembayaran
    const submitKonfirmasiPembayaran = () => {
        if (!modalKonfirmasiBayar) return;
        setIsSubmitting(true);
        router.post(
            route('admin.allocations.confirm_payment', modalKonfirmasiBayar.id),
            {},
            {
                onFinish: () => {
                    setIsSubmitting(false);
                    setModalKonfirmasiBayar(null);
                },
            }
        );
    };

    // 2. Eksekusi Tandai Siap Diambil
    const submitSiapDiambil = () => {
        if (!modalSiapDiambil) return;
        setIsSubmitting(true);
        router.post(
            route('admin.allocations.ready', modalSiapDiambil.id),
            {},
            {
                onFinish: () => {
                    setIsSubmitting(false);
                    setModalSiapDiambil(null);
                },
            }
        );
    };

    // 3. Eksekusi Selesaikan Pengambilan
    const submitSelesai = () => {
        if (!modalSelesai) return;
        setIsSubmitting(true);
        router.post(
            route('admin.allocations.complete', modalSelesai.id),
            {},
            {
                onFinish: () => {
                    setIsSubmitting(false);
                    setModalSelesai(null);
                },
            }
        );
    };

    // 4. Eksekusi Tolak Pembayaran
    const submitTolakPembayaran = (e: React.FormEvent) => {
        e.preventDefault();
        if (!modalTolak) return;

        router.post(
            route('admin.allocations.reject_payment', modalTolak.id),
            { catatan: catatanTolak },
            {
                onSuccess: () => {
                    setModalTolak(null);
                    setCatatanTolak('');
                },
            }
        );
    };

    // 5. Geser Alokasi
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
                            Konfirmasi bukti transfer bank & pembayaran COD pembeli, kelola kesiapan lele, atau geser titik pengambilan.
                        </p>
                    </div>

                    {/* Filter status */}
                    <div className="flex flex-wrap items-center gap-2">
                        {[
                            { key: 'DIRESERVASI', label: 'Direservasi' },
                            { key: 'DIALIHKAN', label: 'Dialihkan' },
                            { key: 'SIAP_DIAMBIL', label: 'Siap Diambil' },
                            { key: 'DIAMBIL', label: 'Diambil' },
                            { key: 'DIBATALKAN_REFUND', label: 'Dibatalkan / Refund' },
                        ].map((tab) => {
                            const count = status_counts?.[tab.key] ?? 0;
                            const isActive = (filter_status || 'DIRESERVASI') === tab.key;

                            return (
                                <button
                                    key={tab.key}
                                    onClick={() => handleFilter(tab.key)}
                                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                                        isActive
                                            ? 'bg-[#17302B] text-white shadow-xs'
                                            : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
                                    }`}
                                >
                                    <span>{tab.label}</span>
                                    <span
                                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-black min-w-5 text-center leading-none ${
                                            isActive
                                                ? 'bg-white/20 text-white'
                                                : 'bg-stone-100 text-stone-700'
                                        }`}
                                    >
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Daftar Alokasi */}
                {daftarAlokasi.length === 0 ? (
                    <div className="bg-white p-12 rounded-3xl text-center border border-[#17302B]/10 text-stone-500 text-sm">
                        Tidak ada alokasi pesanan lele yang sesuai dengan filter ini.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {daftarAlokasi.map((alokasi) => {
                            const payment = alokasi.order?.payment;
                            const isLunas = payment?.status.value === 'SETTLEMENT';
                            const isTransfer = payment?.metode === 'TRANSFER';
                            const isCod = payment?.metode === 'COD';
                            const isMenungguKonfirmasi = payment?.status.value === 'MENUNGGU_KONFIRMASI';

                            return (
                                <div
                                    key={alokasi.id}
                                    className="bg-white p-6 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-4"
                                >
                                    {/* Top Row: IDs and Badges */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
                                        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                                            <span className="font-mono font-black text-sm text-[#17302B]">
                                                {alokasi.order?.kode_pesanan || `Pesanan #${alokasi.order_id}`}
                                            </span>
                                            <span className="text-xs font-bold text-stone-400">•</span>
                                            <span className="text-xs font-bold text-stone-600">
                                                Alokasi #{alokasi.id}
                                            </span>

                                            {/* Status Alokasi */}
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

                                            {/* Status Pembayaran */}
                                            <span
                                                className={`text-xs font-bold px-3 py-0.5 rounded-full flex items-center gap-1 ${
                                                    isLunas
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : isMenungguKonfirmasi
                                                        ? 'bg-amber-100 text-amber-800 animate-pulse'
                                                        : payment?.status.value === 'DENY'
                                                        ? 'bg-rose-100 text-rose-800'
                                                        : 'bg-stone-100 text-stone-700'
                                                }`}
                                            >
                                                {isCod ? (
                                                    <Banknote className="w-3.5 h-3.5" />
                                                ) : (
                                                    <CreditCard className="w-3.5 h-3.5" />
                                                )}
                                                <span>
                                                    {isCod
                                                        ? isLunas
                                                            ? 'COD Lunas'
                                                            : 'COD (Bayar di Tempat)'
                                                        : isLunas
                                                        ? 'Transfer Lunas'
                                                        : isMenungguKonfirmasi
                                                        ? 'Bukti Siap Diverifikasi'
                                                        : 'Transfer Menunggu Bukti'}
                                                </span>
                                            </span>

                                            {alokasi.dialihkan_dari_rw && (
                                                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                                                    Limpahan dari {alokasi.dialihkan_dari_rw.nama}
                                                </span>
                                            )}
                                        </div>

                                        <div className="text-xs text-stone-500">
                                            Total Tagihan:{' '}
                                            <span className="font-extrabold text-[#2F6B4F]">
                                                {alokasi.order?.total_harga_format}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Middle Details Grid */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                                        {/* Kolom 1: Produk */}
                                        <div>
                                            <div className="text-stone-500 font-medium">Produk & Jumlah:</div>
                                            <div className="text-base font-extrabold text-[#17302B] mt-0.5">
                                                {alokasi.product?.nama}
                                            </div>
                                            <div className="text-sm font-black text-[#2F6B4F]">
                                                {alokasi.jumlah_kg} kg lele segar
                                            </div>
                                            <div className="text-stone-500 mt-1">
                                                Jarak pembeli: <b>± {alokasi.jarak_km} km</b>
                                            </div>
                                        </div>

                                        {/* Kolom 2: Pembeli & Pembayaran */}
                                        <div className="space-y-1.5">
                                            <div className="text-stone-500 font-medium">Data Pembeli:</div>
                                            <div className="font-bold text-[#17302B] flex items-center gap-1.5">
                                                <User className="w-3.5 h-3.5 text-[#2F6B4F]" />
                                                {alokasi.order?.user ? (
                                                    <span>{alokasi.order.user.name}</span>
                                                ) : (
                                                    <span className="italic text-rose-600">Akun Telah Dihapus</span>
                                                )}
                                            </div>
                                            <div className="text-stone-600 flex items-center gap-1.5">
                                                <Phone className="w-3.5 h-3.5 text-[#2F6B4F]" />
                                                <span>{alokasi.order?.user?.no_hp || '—'}</span>
                                            </div>

                                            {/* Bukti Transfer Button */}
                                            {payment?.bukti_transfer_url && (
                                                <div className="pt-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => setPreviewBuktiUrl(payment.bukti_transfer_url!)}
                                                        className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg border border-blue-200 transition-colors"
                                                    >
                                                        <FileText className="w-3.5 h-3.5" />
                                                        <span>Lihat Bukti Transfer</span>
                                                        <ExternalLink className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        {/* Kolom 3: Action Buttons */}
                                        <div className="flex flex-col justify-start md:items-end gap-2 pt-2 md:pt-0">
                                            {/* TAHAP 1: DIRESERVASI -> HANYA 3 BUTTON: Pembayaran Diterima, Tolak Pembayaran, Geser Lokasi */}
                                            {alokasi.status.value === 'DIRESERVASI' && (
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <button
                                                        onClick={() => setModalKonfirmasiBayar(alokasi)}
                                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all active:scale-95"
                                                        title={isCod ? 'Setujui pesanan COD dan langsung alihkan ke tahap siap diambil' : 'Terima pembayaran transfer dan langsung alihkan ke tahap siap diambil'}
                                                    >
                                                        <Check className="w-3.5 h-3.5" />
                                                        <span>{isCod ? 'Setujui Pembayaran COD' : 'Pembayaran Diterima'}</span>
                                                    </button>

                                                    <button
                                                        onClick={() => setModalTolak(alokasi)}
                                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-rose-300 text-rose-600 hover:bg-rose-50 font-bold text-xs transition-colors active:scale-95"
                                                        title="Tolak pembayaran dan batalkan pesanan"
                                                    >
                                                        <XCircle className="w-3.5 h-3.5" />
                                                        <span>Tolak Pembayaran</span>
                                                    </button>

                                                    <button
                                                        onClick={() => bukaModalGeser(alokasi)}
                                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-amber-300 text-amber-700 hover:bg-amber-50 font-bold text-xs transition-colors active:scale-95"
                                                        title="Geser alokasi ke RW lain"
                                                    >
                                                        <ArrowRightLeft className="w-3.5 h-3.5" />
                                                        <span>Geser Lokasi</span>
                                                    </button>
                                                </div>
                                            )}

                                            {/* TAHAP 2: DIALIHKAN -> Hanya info badge */}
                                            {alokasi.status.value === 'DIALIHKAN' && (
                                                <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                                                    Telah Dialihkan ke RW Lain
                                                </span>
                                            )}

                                            {/* TAHAP 3: SIAP DIAMBIL -> HANYA 1 BUTTON: Selesaikan Pengambilan */}
                                            {alokasi.status.value === 'SIAP_DIAMBIL' && (
                                                <button
                                                    onClick={() => setModalSelesai(alokasi)}
                                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all active:scale-95"
                                                >
                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                    <span>Selesaikan Pengambilan</span>
                                                </button>
                                            )}

                                            {/* TAHAP 4: DIAMBIL -> HANYA 1 BUTTON: Refund */}
                                            {alokasi.status.value === 'DIAMBIL' && (
                                                <button
                                                    onClick={() => {
                                                        setModalRefund(alokasi);
                                                        resetRefund();
                                                    }}
                                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-300 font-bold text-xs transition-colors active:scale-95"
                                                >
                                                    <ArrowRightLeft className="w-3.5 h-3.5" />
                                                    <span>Refund</span>
                                                </button>
                                            )}

                                            {/* TAHAP 5: DIBATALKAN / REFUND -> Info Status & Bukti Refund */}
                                            {(alokasi.status.value === 'DIBATALKAN' || alokasi.status.value === 'DIRILIS' || payment?.status.value === 'REFUND') && (
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                                                        {payment?.status.value === 'REFUND' ? 'Telah Direfund' : 'Dibatalkan'}
                                                    </span>
                                                    {payment?.bukti_refund_url && (
                                                        <button
                                                            onClick={() => setPreviewBuktiUrl(payment.bukti_refund_url || null)}
                                                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-bold text-xs hover:bg-purple-100 transition-colors"
                                                        >
                                                            <FileText className="w-3 h-3" />
                                                            <span>Lihat Bukti Refund</span>
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Catatan Admin / Catatan Pembeli */}
                                    {alokasi.order?.catatan && (
                                        <div className="p-2.5 bg-stone-50 rounded-xl text-xs text-stone-600">
                                            <span className="font-bold text-stone-700">Catatan Pembeli:</span>{' '}
                                            "{alokasi.order.catatan}"
                                        </div>
                                    )}

                                    {payment?.catatan_admin && (
                                        <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
                                            <span className="font-bold">Catatan Verifikasi Admin:</span>{' '}
                                            "{payment.catatan_admin}"
                                        </div>
                                    )}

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
                            );
                        })}
                    </div>
                )}
            </div>

            {/* MODAL 1: Konfirmasi Pembayaran Diterima */}
            {modalKonfirmasiBayar && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-200 space-y-5">
                        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                            <div className="flex items-center gap-2.5">
                                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                                    <Check className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-[#17302B]">
                                        {modalKonfirmasiBayar.order?.payment?.metode === 'COD'
                                            ? 'Konfirmasi Pesanan COD'
                                            : 'Konfirmasi Pembayaran'}
                                    </h3>
                                    <p className="text-xs text-stone-500">
                                        {modalKonfirmasiBayar.order?.payment?.metode === 'COD'
                                            ? 'Setujui pesanan bayar di tempat (COD) dari pembeli'
                                            : 'Pastikan pembayaran telah benar-benar diterima'}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setModalKonfirmasiBayar(null)}
                                className="p-1 text-stone-400 hover:text-stone-700 rounded-full transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Rincian Pesanan */}
                        <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/80 space-y-2.5 text-xs">
                            <div className="flex justify-between items-center">
                                <span className="text-stone-500">Kode Pesanan:</span>
                                <span className="font-mono font-black text-[#17302B]">
                                    {modalKonfirmasiBayar.order?.kode_pesanan}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-stone-500">Nama Pembeli:</span>
                                <span className="font-bold text-stone-800">
                                    {modalKonfirmasiBayar.order?.user?.name || 'Akun Telah Dihapus'}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-stone-500">Metode Bayar:</span>
                                <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                    {modalKonfirmasiBayar.order?.payment?.metode === 'COD'
                                        ? 'Bayar di Tempat (COD)'
                                        : 'Transfer Bank'}
                                </span>
                            </div>
                            <div className="pt-2 border-t border-stone-200 flex justify-between items-center text-sm font-bold">
                                <span className="text-stone-700">Total Pelunasan:</span>
                                <span className="font-black text-[#2F6B4F] text-base">
                                    {modalKonfirmasiBayar.order?.total_harga_format}
                                </span>
                            </div>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs leading-relaxed">
                            {modalKonfirmasiBayar.order?.payment?.metode === 'COD' ? (
                                <p>
                                    Konfirmasi ini menandakan Anda menyetujui pesanan COD dari pembeli. Status pesanan akan dialihkan ke tahap <b>Siap Diambil</b> dan pembayaran tunai diterima saat lele diambil di kolam RW.
                                </p>
                            ) : (
                                <p>
                                    Konfirmasi ini menandakan dana transfer pembeli telah <b>masuk ke rekening bank RW</b> Anda. Status pesanan akan otomatis berubah menjadi <b>Dibayar</b>.
                                </p>
                            )}
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setModalKonfirmasiBayar(null)}
                                disabled={isSubmitting}
                                className="px-5 py-2.5 rounded-full border border-stone-300 hover:bg-stone-50 text-stone-700 font-bold text-xs transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={submitKonfirmasiPembayaran}
                                disabled={isSubmitting}
                                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all active:scale-95 disabled:opacity-50"
                            >
                                <Check className="w-4 h-4" />
                                <span>
                                    {isSubmitting
                                        ? 'Memproses...'
                                        : modalKonfirmasiBayar.order?.payment?.metode === 'COD'
                                        ? 'Konfirmasi COD'
                                        : 'Ya, Konfirmasi Lunas'}
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL 2: Tandai Siap Diambil */}
            {modalSiapDiambil && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-200 space-y-5">
                        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                            <div className="flex items-center gap-2.5">
                                <div className="w-10 h-10 rounded-2xl bg-[#8DBF6A]/20 text-[#2F6B4F] flex items-center justify-center shrink-0">
                                    <PackageCheck className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-[#17302B]">
                                        Tandai Siap Diambil
                                    </h3>
                                    <p className="text-xs text-stone-500">
                                        Perbarui status kesiapan lele segar di kolam
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setModalSiapDiambil(null)}
                                className="p-1 text-stone-400 hover:text-stone-700 rounded-full transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Rincian Pesanan */}
                        <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/80 space-y-2 text-xs">
                            <div className="flex justify-between items-center">
                                <span className="text-stone-500">Kode Pesanan:</span>
                                <span className="font-mono font-black text-[#17302B]">
                                    {modalSiapDiambil.order?.kode_pesanan}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-stone-500">Pembeli:</span>
                                <span className="font-bold text-stone-800">
                                    {modalSiapDiambil.order?.user?.name || 'Akun Telah Dihapus'}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-stone-500">Produk Lele:</span>
                                <span className="font-bold text-[#17302B]">
                                    {modalSiapDiambil.product?.nama}
                                </span>
                            </div>
                            <div className="pt-2 border-t border-stone-200 flex justify-between items-center font-bold">
                                <span className="text-stone-700">Jumlah Disiapkan:</span>
                                <span className="text-sm font-black text-[#2F6B4F]">
                                    {modalSiapDiambil.jumlah_kg} kg lele segar
                                </span>
                            </div>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-[#8DBF6A]/15 border border-[#8DBF6A]/30 text-[#17302B] text-xs leading-relaxed">
                            <p>
                                Tandai bahwa lele hidup seberat <b>{modalSiapDiambil.jumlah_kg} kg</b> telah selesai ditimbang dan disiapkan. Pembeli akan melihat notifikasi bahwa pesanan telah <b>Siap Diambil</b> di lokasi kolam.
                            </p>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setModalSiapDiambil(null)}
                                disabled={isSubmitting}
                                className="px-5 py-2.5 rounded-full border border-stone-300 hover:bg-stone-50 text-stone-700 font-bold text-xs transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={submitSiapDiambil}
                                disabled={isSubmitting}
                                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#2F6B4F] hover:bg-[#17302B] text-white font-bold text-xs shadow-md transition-all active:scale-95 disabled:opacity-50"
                            >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>{isSubmitting ? 'Memproses...' : 'Ya, Tandai Siap Diambil'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL 3: Selesaikan Pengambilan */}
            {modalSelesai && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-200 space-y-5">
                        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                            <div className="flex items-center gap-2.5">
                                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                                    <Truck className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-[#17302B]">
                                        Selesaikan Pengambilan
                                    </h3>
                                    <p className="text-xs text-stone-500">
                                        Konfirmasi penyerahan lele ke pembeli
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setModalSelesai(null)}
                                className="p-1 text-stone-400 hover:text-stone-700 rounded-full transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Rincian Pesanan */}
                        <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/80 space-y-2 text-xs">
                            <div className="flex justify-between items-center">
                                <span className="text-stone-500">Kode Pesanan:</span>
                                <span className="font-mono font-black text-[#17302B]">
                                    {modalSelesai.order?.kode_pesanan}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-stone-500">Pembeli:</span>
                                <span className="font-bold text-stone-800">
                                    {modalSelesai.order?.user?.name || 'Akun Telah Dihapus'}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-stone-500">Produk:</span>
                                <span className="font-bold text-[#17302B]">
                                    {modalSelesai.product?.nama}
                                </span>
                            </div>
                            <div className="pt-2 border-t border-stone-200 flex justify-between items-center font-bold">
                                <span className="text-stone-700">Lele Diserahkan:</span>
                                <span className="text-sm font-black text-[#2F6B4F]">
                                    {modalSelesai.jumlah_kg} kg lele segar
                                </span>
                            </div>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs leading-relaxed space-y-1">
                            <div className="font-bold flex items-center gap-1.5 text-amber-900">
                                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                                <span>Pemotongan Stok Fisik Kolam:</span>
                            </div>
                            <p>
                                Penyerahan lele ini akan <b>secara otomatis memotong stok fisik</b> kolam RW sebesar <b>{modalSelesai.jumlah_kg} kg</b> di sistem inventaris.
                            </p>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setModalSelesai(null)}
                                disabled={isSubmitting}
                                className="px-5 py-2.5 rounded-full border border-stone-300 hover:bg-stone-50 text-stone-700 font-bold text-xs transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={submitSelesai}
                                disabled={isSubmitting}
                                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all active:scale-95 disabled:opacity-50"
                            >
                                <Check className="w-4 h-4" />
                                <span>{isSubmitting ? 'Memproses...' : 'Ya, Selesaikan Pengambilan'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL 4: Pratinjau Bukti Transfer */}
            {previewBuktiUrl && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl p-6 max-w-xl w-full shadow-2xl border border-stone-200 space-y-4">
                        <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                            <h3 className="font-bold text-base text-[#17302B] flex items-center gap-2">
                                <FileText className="w-5 h-5 text-[#2F6B4F]" />
                                <span>Bukti Pembayaran Pembeli</span>
                            </h3>
                            <button
                                onClick={() => setPreviewBuktiUrl(null)}
                                className="p-1 text-stone-400 hover:text-stone-700 rounded-full transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="max-h-[70vh] overflow-auto flex items-center justify-center bg-stone-50 rounded-2xl p-2 border border-stone-100">
                            {previewBuktiUrl.endsWith('.pdf') ? (
                                <iframe
                                    src={previewBuktiUrl}
                                    title="Bukti PDF"
                                    className="w-full h-96 rounded-xl"
                                />
                            ) : (
                                <img
                                    src={previewBuktiUrl}
                                    alt="Bukti Transfer"
                                    className="max-h-[60vh] object-contain rounded-xl"
                                />
                            )}
                        </div>

                        <div className="flex items-center justify-between pt-2">
                            <a
                                href={previewBuktiUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2F6B4F] hover:underline"
                            >
                                <span>Buka di Tab Baru</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                            <button
                                onClick={() => setPreviewBuktiUrl(null)}
                                className="px-5 py-2 rounded-full bg-[#17302B] text-white font-bold text-xs"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL 5: Tolak Pembayaran */}
            {modalTolak && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-200 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="font-bold text-base text-rose-700 flex items-center gap-2">
                                <XCircle className="w-5 h-5" />
                                <span>Tolak Bukti Pembayaran</span>
                            </h3>
                            <button
                                onClick={() => setModalTolak(null)}
                                className="p-1 text-stone-400 hover:text-stone-700 rounded-full transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <p className="text-xs text-stone-600">
                            Masukkan alasan penolakan bukti transfer untuk pesanan{' '}
                            <b>{modalTolak.order?.kode_pesanan}</b>. Pembeli akan diminta mengunggah bukti baru.
                        </p>

                        <form onSubmit={submitTolakPembayaran} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                                    Alasan Penolakan
                                </label>
                                <textarea
                                    value={catatanTolak}
                                    onChange={(e) => setCatatanTolak(e.target.value)}
                                    rows={3}
                                    placeholder="Contoh: Saldo belum masuk di rekening atau nominal transfer tidak sesuai..."
                                    className="w-full rounded-2xl border-stone-200 focus:border-rose-500 focus:ring-rose-500 text-xs"
                                    required
                                />
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setModalTolak(null)}
                                    className="px-4 py-2 rounded-full border border-stone-300 text-stone-700 font-bold text-xs"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md transition-all"
                                >
                                    Konfirmasi Tolak
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 6: Geser Lokasi */}
            {modalGeser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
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
                                className="p-1 text-stone-400 hover:text-stone-700 rounded-full transition-colors"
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
            {/* MODAL 6: Upload Bukti Refund */}
            {modalRefund && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-stone-200 space-y-5">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <ArrowRightLeft className="w-5 h-5 text-purple-600" />
                                <h3 className="font-bold text-lg text-[#17302B]">
                                    Proses Refund / Pengembalian Dana
                                </h3>
                            </div>
                            <button
                                onClick={() => setModalRefund(null)}
                                className="p-1 text-stone-400 hover:text-stone-700 rounded-full transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 text-purple-900 text-xs space-y-1 leading-relaxed">
                            <div className="font-bold">Pengembalian Dana Pembeli:</div>
                            <p>
                                Pesanan <b>{modalRefund.order?.kode_pesanan}</b> ({modalRefund.order?.user?.name || 'Akun Telah Dihapus'}) sejumlah <b>{modalRefund.order?.total_harga_format}</b>.
                                Silakan transfer kembali dana ke rekening pembeli, lalu unggah bukti transfer refund di bawah ini. Status pesanan akan otomatis dibatalkan dan stok dirilis.
                            </p>
                        </div>

                        <form onSubmit={submitRefund} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                    Unggah Bukti Transfer Refund (Wajib)
                                </label>
                                <input
                                    type="file"
                                    accept="image/*,application/pdf"
                                    onChange={(e) => setDataRefund('bukti_refund', e.target.files ? e.target.files[0] : null)}
                                    className="w-full text-xs text-stone-500 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-purple-100 file:text-purple-700 hover:file:bg-purple-200 cursor-pointer"
                                    required
                                />
                                {errorsRefund.bukti_refund && (
                                    <p className="text-xs text-rose-600 font-semibold mt-1">{errorsRefund.bukti_refund}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                    Catatan / Alasan Refund (Opsional)
                                </label>
                                <textarea
                                    value={dataRefund.catatan_refund}
                                    onChange={(e) => setDataRefund('catatan_refund', e.target.value)}
                                    rows={2}
                                    placeholder="Contoh: Stok lele mendadak habis atau pembeli meminta pembatalan..."
                                    className="w-full rounded-2xl border-stone-200 focus:border-purple-600 focus:ring-purple-600 text-sm"
                                />
                                {errorsRefund.catatan_refund && (
                                    <p className="text-xs text-rose-600 font-semibold mt-1">{errorsRefund.catatan_refund}</p>
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setModalRefund(null)}
                                    className="px-5 py-2.5 rounded-full border border-stone-300 text-stone-700 font-bold text-xs"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processingRefund}
                                    className="px-6 py-2.5 rounded-full bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
                                >
                                    {processingRefund ? 'Memproses Refund...' : 'Kirim Bukti Refund'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
