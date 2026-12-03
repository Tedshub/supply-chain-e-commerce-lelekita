import { Head, Link, router, useForm } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';
import Footer from '@/Components/Footer';
import FlashMessage from '@/Components/FlashMessage';
import PetaLeaflet from '@/Components/PetaLeaflet';
import { Order } from '@/types';
import {
    MapPin,
    Calendar,
    Phone,
    Clock,
    CreditCard,
    CheckCircle2,
    AlertCircle,
    AlertTriangle,
    ArrowLeft,
    ShieldAlert,
    Banknote,
    Upload,
    FileText,
    Copy,
    Check,
    ExternalLink,
    X,
    ArrowRightLeft,
} from 'lucide-react';
import { useState } from 'react';

interface DetailPesananProps {
    order: { data: Order };
}

export default function DetailPesanan({ order }: DetailPesananProps) {
    const pesanan = order.data;
    const payment = pesanan.payment;
    const rwBank = pesanan.rw_bank;

    const [copiedRekening, setCopiedRekening] = useState(false);
    const [previewBuktiModal, setPreviewBuktiModal] = useState<string | null>(null);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [isCanceling, setIsCanceling] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        bukti_transfer: null as File | null,
    });

    const copyRekening = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopiedRekening(true);
        setTimeout(() => setCopiedRekening(false), 2000);
    };

    const handleUploadBukti = (e: React.FormEvent) => {
        e.preventDefault();
        if (!data.bukti_transfer) return;

        post(route('user.orders.upload_bukti', pesanan.id), {
            forceFormData: true,
            onSuccess: () => {
                reset();
            },
        });
    };

    const handleConfirmBatalkan = () => {
        setIsCanceling(true);
        router.post(
            route('user.orders.cancel', pesanan.id),
            {},
            {
                onFinish: () => {
                    setIsCanceling(false);
                    setShowCancelModal(false);
                },
            }
        );
    };

    // Siapkan marker peta
    const petaMarkers = (pesanan.allocations || [])
        .filter((alokasi) => alokasi.rw && alokasi.rw.latitude && alokasi.rw.longitude)
        .map((alokasi) => ({
            id: `rw-${alokasi.id}`,
            latitude: alokasi.rw!.latitude,
            longitude: alokasi.rw!.longitude,
            title: alokasi.rw!.nama,
            description: `${alokasi.rw!.alamat} (${alokasi.jumlah_kg} kg lele)`,
            badge: `${alokasi.jumlah_kg} kg`,
            isUser: false,
        }));

    if (pesanan.latitude && pesanan.longitude) {
        petaMarkers.push({
            id: 'user-coord',
            latitude: pesanan.latitude,
            longitude: pesanan.longitude,
            title: 'Lokasi Pemesan',
            description: pesanan.alamat_snapshot,
            badge: 'Anda di Sini',
            isUser: true,
        });
    }

    const isMenungguPembayaran =
        pesanan.status.value === 'MENUNGGU_PEMBAYARAN' &&
        (!payment || payment.status.value === 'PENDING' || payment.status.value === 'MENUNGGU_KONFIRMASI');

    const isTransfer = !payment?.metode || payment.metode === 'TRANSFER';
    const isCod = payment?.metode === 'COD';
    const isLunas = payment?.status.value === 'SETTLEMENT';
    const isMenungguKonfirmasi =
        payment?.status.value === 'MENUNGGU_KONFIRMASI' || (isCod && pesanan.status.value === 'MENUNGGU_PEMBAYARAN');
    const isDitolak = payment?.status.value === 'DENY';
    const isDibatalkan = pesanan.status.value === 'DIBATALKAN';

    return (
        <div className="min-h-screen bg-[#F6F2EA] text-[#17302B] font-sans">
            <Head title={`Pesanan ${pesanan.kode_pesanan} — LeleKita`} />

            <FlashMessage />
            <Navbar />

            <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 pb-24 md:pb-16">
                {/* Back button */}
                <div className="mb-6">
                    <Link
                        href={route('user.orders.index')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2F6B4F] hover:text-[#17302B] transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kembali ke Riwayat Pesanan</span>
                    </Link>
                </div>

                {/* Header status */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl sm:text-3xl font-black text-[#17302B]">
                                {pesanan.kode_pesanan}
                            </h1>
                            <span
                                className={`text-xs font-bold px-3 py-1 rounded-full ${
                                    payment?.status?.value === 'REFUND'
                                        ? 'bg-purple-100 text-purple-800'
                                        : pesanan.status.value === 'SELESAI'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : pesanan.status.value === 'SIAP_DIAMBIL'
                                        ? 'bg-green-100 text-green-800 animate-pulse'
                                        : pesanan.status.value === 'DIBAYAR'
                                        ? 'bg-blue-100 text-blue-800'
                                        : isDibatalkan
                                        ? 'bg-rose-100 text-rose-800'
                                        : isMenungguKonfirmasi && pesanan.status.value === 'MENUNGGU_PEMBAYARAN'
                                        ? 'bg-amber-100 text-amber-800'
                                        : pesanan.status.value === 'MENUNGGU_PEMBAYARAN'
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-rose-100 text-rose-800'
                                }`}
                            >
                                {payment?.status?.value === 'REFUND'
                                    ? 'Dikembalikan (Refund)'
                                    : isDibatalkan
                                    ? 'Dibatalkan'
                                    : isMenungguKonfirmasi && pesanan.status.value === 'MENUNGGU_PEMBAYARAN'
                                    ? 'Menunggu Konfirmasi Penjual'
                                    : pesanan.status.label}
                            </span>
                        </div>
                        <p className="text-xs text-stone-500 mt-1 flex items-center gap-2">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Dipesan pada: {pesanan.created_at}</span>
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        {pesanan.status.value === 'MENUNGGU_PEMBAYARAN' && !isLunas && !isDibatalkan && (
                            <button
                                type="button"
                                onClick={() => setShowCancelModal(true)}
                                className="px-4 py-2.5 rounded-full border border-stone-300 hover:border-rose-400 text-stone-700 hover:text-rose-600 text-xs font-bold transition-colors shadow-xs"
                            >
                                Batalkan Pesanan
                            </button>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Kolom Kiri: Titik Pengambilan RW */}
                    <div className="lg:col-span-7 space-y-6">
                        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-6">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-bold text-[#17302B] flex items-center gap-2">
                                    <MapPin className="w-5 h-5 text-[#2F6B4F]" />
                                    <span>Titik Lokasi Pengambilan Lele</span>
                                </h2>
                            </div>

                            <p className="text-xs text-stone-600 leading-relaxed">
                                Lele hidup disiapkan di kolam warga RW berikut. Harap membawa wadah atau ember saat mengambil lele segar Anda.
                            </p>

                            {/* Daftar Alokasi Titik Pengambilan */}
                            <div className="space-y-4">
                                {pesanan.allocations?.map((alokasi, idx) => (
                                    <div
                                        key={alokasi.id}
                                        className="p-5 rounded-2xl bg-[#F6F2EA] border border-[#17302B]/10 space-y-3"
                                    >
                                        {/* Shifted alert notice */}
                                        {alokasi.dialihkan_dari_rw && (
                                            <div className="p-3 rounded-xl bg-amber-100/70 border border-amber-300 text-amber-900 text-xs flex items-start gap-2">
                                                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                                                <div>
                                                    <span className="font-bold">Pengalihan Lokasi oleh Admin RW:</span> Titik pengambilan digeser dari <b>{alokasi.dialihkan_dari_rw.nama}</b> ke <b>{alokasi.rw?.nama}</b> untuk menjamin stok lele terbaik Anda.
                                                    {alokasi.pickup_logs && alokasi.pickup_logs.length > 0 && (
                                                        <div className="mt-1 italic text-amber-800">
                                                            Alasan: "{alokasi.pickup_logs[alokasi.pickup_logs.length - 1].alasan}"
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <div className="text-xs font-bold text-[#2F6B4F] uppercase tracking-wider">
                                                    Titik Pengambilan #{idx + 1}
                                                </div>
                                                {alokasi.rw ? (
                                                    <>
                                                        <h3 className="text-base font-extrabold text-[#17302B] mt-0.5">
                                                            {alokasi.rw.nama}
                                                        </h3>
                                                        <p className="text-xs text-stone-600 mt-1">
                                                            {alokasi.rw.alamat}
                                                        </p>
                                                    </>
                                                ) : (
                                                    <>
                                                        <h3 className="text-base font-extrabold text-rose-600 italic mt-0.5">
                                                            Akun penjual telah dihapus
                                                        </h3>
                                                        <p className="text-xs text-stone-500 mt-1">
                                                            Data pengelola kolam RW sudah tidak tersedia karena akun penjual telah dihapus.
                                                        </p>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        {alokasi.rw && (
                                            <div className="pt-2 border-t border-[#17302B]/10 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-600">
                                                <div className="flex items-center gap-1.5">
                                                    <Clock className="w-3.5 h-3.5 text-[#2F6B4F]" />
                                                    <span>Jam: {alokasi.rw.jam_pengambilan || '08:00 - 17:00 WIB'}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <Phone className="w-3.5 h-3.5 text-[#2F6B4F]" />
                                                    <span>Kontak: {alokasi.rw.kontak}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {/* Peta Lokasi Leaflet */}
                            <div>
                                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                                    Peta Rute & Titik Pengambilan
                                </h4>
                                <PetaLeaflet
                                    markers={petaMarkers}
                                    className="h-64 sm:h-72 w-full rounded-2xl border border-stone-200"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Kolom Kanan: Rincian Produk & Status Pembayaran */}
                    <div className="lg:col-span-5 space-y-6">
                        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-5">
                            <h2 className="text-base font-bold text-[#17302B]">Item Produk</h2>

                            <div className="divide-y divide-stone-100">
                                {pesanan.items.map((it) => (
                                    <div key={it.id} className="py-3 flex justify-between items-center text-sm">
                                        <div>
                                            <div className="font-bold text-[#17302B]">{it.nama_produk}</div>
                                            <div className="text-xs text-stone-500 mt-0.5">
                                                {it.harga_satuan_format} × {it.qty} ({it.total_kg} kg)
                                            </div>
                                        </div>
                                        <div className="font-bold text-[#2F6B4F]">
                                            {it.subtotal_format}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="pt-4 border-t border-[#17302B]/10 space-y-2.5">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-stone-600">Metode Bayar:</span>
                                    <span className="font-bold text-xs px-2.5 py-1 rounded-full bg-stone-100 text-stone-800">
                                        {isCod ? 'Bayar di Tempat (COD)' : 'Transfer Bank'}
                                    </span>
                                </div>

                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-stone-600">Status Pembayaran:</span>
                                    <span
                                        className={`font-bold text-xs px-2.5 py-1 rounded-full ${
                                            isLunas
                                                ? 'bg-emerald-100 text-emerald-800'
                                                : isMenungguKonfirmasi
                                                ? 'bg-amber-100 text-amber-800'
                                                : isDitolak
                                                ? 'bg-rose-100 text-rose-800'
                                                : 'bg-stone-100 text-stone-800'
                                        }`}
                                    >
                                        {payment?.status.label || 'Belum Dibayar'}
                                    </span>
                                </div>

                                <div className="pt-2 border-t border-stone-100 flex justify-between items-center text-base font-bold">
                                    <span className="text-[#17302B]">Total Bayar:</span>
                                    <span className="text-2xl font-black text-[#2F6B4F]">
                                        {pesanan.total_harga_format}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Card Pembayaran Khusus Transfer / COD / Refund */}
                        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-4">
                            <h3 className="font-bold text-base text-[#17302B] flex items-center gap-2">
                                {payment?.status?.value === 'REFUND' ? (
                                    <>
                                        <ArrowRightLeft className="w-5 h-5 text-purple-600" />
                                        <span>Status Refund Pesanan</span>
                                    </>
                                ) : isDibatalkan ? (
                                    <>
                                        <AlertCircle className="w-5 h-5 text-rose-500" />
                                        <span>Status Pesanan</span>
                                    </>
                                ) : isCod ? (
                                    <>
                                        <Banknote className="w-5 h-5 text-[#2F6B4F]" />
                                        <span>Instruksi Bayar di Tempat (COD)</span>
                                    </>
                                ) : (
                                    <>
                                        <CreditCard className="w-5 h-5 text-[#2F6B4F]" />
                                        <span>Instruksi Transfer Bank</span>
                                    </>
                                )}
                            </h3>

                            {payment?.status?.value === 'REFUND' ? (
                                <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 text-purple-900 text-xs space-y-3 leading-relaxed">
                                    <div className="font-bold flex items-center gap-1.5 text-purple-800 text-sm">
                                        <ArrowRightLeft className="w-4 h-4" />
                                        <span>Dana Telah Dikembalikan (Refund)</span>
                                    </div>
                                    <p>
                                        Admin RW telah memproses pengembalian dana pembayaran untuk pesanan ini. Silakan periksa mutasi rekening Anda.
                                    </p>
                                    {payment.catatan_refund && (
                                        <div className="bg-white/80 p-3 rounded-xl border border-purple-200/60">
                                            <span className="font-bold text-purple-950">Catatan Admin:</span> "{payment.catatan_refund}"
                                        </div>
                                    )}
                                    {payment.refunded_at && (
                                        <p className="text-[11px] text-purple-700 font-medium">
                                            Diproses pada: {payment.refunded_at} {payment.refunded_by ? `oleh ${payment.refunded_by}` : ''}
                                        </p>
                                    )}
                                    {payment.bukti_refund_url && (
                                        <button
                                            type="button"
                                            onClick={() => setPreviewBuktiModal(payment.bukti_refund_url || null)}
                                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-purple-700 text-white font-bold text-xs hover:bg-purple-800 transition-colors shadow-xs"
                                        >
                                            <FileText className="w-3.5 h-3.5" />
                                            <span>Lihat Bukti Transfer Refund</span>
                                        </button>
                                    )}
                                </div>
                            ) : isDibatalkan ? (
                                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs space-y-1.5 leading-relaxed">
                                    <div className="font-bold flex items-center gap-1.5 text-rose-800">
                                        <AlertCircle className="w-4 h-4" />
                                        <span>Pesanan Telah Dibatalkan</span>
                                    </div>
                                    <p>
                                        Pesanan ini telah dibatalkan. Reservasi stok lele segar telah dilepaskan kembali ke kolam RW.
                                    </p>
                                </div>
                            ) : isCod ? (
                                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-2 leading-relaxed">
                                    <p className="font-bold">
                                        Anda memilih metode Bayar di Tempat (COD).
                                    </p>
                                    <p>
                                        Silakan siapkan uang tunai pas sebesar <b>{pesanan.total_harga_format}</b> saat Anda mengambil lele di kolam RW.
                                    </p>
                                    <p className="text-[11px] text-emerald-700">
                                        Admin RW akan langsung mengonfirmasi status pesanan Anda menjadi "Lunas" setelah Anda menyelesaikan pembayaran di lokasi.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {/* Info Rekening Bank RW */}
                                    {rwBank ? (
                                        <div className="p-4 rounded-2xl bg-[#F6F2EA] border border-[#17302B]/10 space-y-2 text-xs">
                                            <div className="text-[11px] font-bold text-[#EE7358] uppercase">
                                                Rekening Pengelola ({rwBank.nama})
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-stone-500">Nama Bank:</span>
                                                <span className="font-extrabold text-[#17302B]">
                                                    {rwBank.nama_bank || 'Bank Jateng'}
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-stone-500">No. Rekening:</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono font-black text-sm text-[#2F6B4F]">
                                                        {rwBank.nomor_rekening || '—'}
                                                    </span>
                                                    {rwBank.nomor_rekening && (
                                                        <button
                                                            type="button"
                                                            onClick={() => copyRekening(rwBank.nomor_rekening!)}
                                                            className="p-1 rounded-md hover:bg-stone-200 text-stone-600 transition-colors"
                                                            title="Salin No Rekening"
                                                        >
                                                            {copiedRekening ? (
                                                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                                            ) : (
                                                                <Copy className="w-3.5 h-3.5" />
                                                            )}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-stone-500">Atas Nama:</span>
                                                <span className="font-bold text-stone-800">
                                                    {rwBank.atas_nama_rekening || '—'}
                                                </span>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold italic">
                                            Akun penjual telah dihapus — informasi rekening pengelola tidak lagi tersedia.
                                        </div>
                                    )}

                                    {/* Status Pembayaran Info */}
                                    {isLunas && (
                                        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-1">
                                            <div className="flex items-center gap-2 font-bold text-emerald-800">
                                                <CheckCircle2 className="w-4 h-4" />
                                                <span>Pembayaran Telah Dikonfirmasi Lunas</span>
                                            </div>
                                            {payment?.dikonfirmasi_pada && (
                                                <p className="text-[11px] text-emerald-700">
                                                    Dikonfirmasi oleh Admin RW pada {payment.dikonfirmasi_pada}.
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {isMenungguKonfirmasi && (
                                        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
                                            <div className="font-bold text-amber-800 flex items-center gap-1.5">
                                                <Clock className="w-4 h-4" />
                                                <span>Menunggu Konfirmasi Penjual</span>
                                            </div>
                                            <p>
                                                {isCod
                                                    ? 'Pesanan dengan metode bayar di tempat (COD) sedang menunggu persetujuan penjual. Harap siapkan uang pas saat pengambilan lele.'
                                                    : 'Bukti transfer Anda telah dikirim dan sedang diverifikasi oleh penjual. Harap menunggu konfirmasi.'}
                                            </p>
                                        </div>
                                    )}

                                    {isDitolak && (
                                        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs space-y-1">
                                            <div className="font-bold text-rose-800 flex items-center gap-1.5">
                                                <AlertCircle className="w-4 h-4" />
                                                <span>Bukti Pembayaran Ditolak</span>
                                            </div>
                                            <p>
                                                Alasan: <i>"{payment?.catatan_admin || 'Bukti transfer tidak valid'}"</i>
                                            </p>
                                            <p className="text-[11px] text-rose-700">
                                                Silakan unggah ulang bukti transfer yang benar di bawah ini.
                                            </p>
                                        </div>
                                    )}

                                    {/* Preview Bukti yang Sudah Diunggah */}
                                    {payment?.bukti_transfer_url && (
                                        <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between text-xs">
                                            <div className="flex items-center gap-2 truncate">
                                                <FileText className="w-4 h-4 text-[#2F6B4F]" />
                                                <span className="font-medium text-stone-700 truncate">
                                                    Bukti Transfer Terkirim
                                                </span>
                                            </div>
                                            <a
                                                href={payment.bukti_transfer_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 font-bold text-[#2F6B4F] hover:underline"
                                            >
                                                <span>Lihat File</span>
                                                <ExternalLink className="w-3.5 h-3.5" />
                                            </a>
                                        </div>
                                    )}

                                    {/* Upload Bukti Form jika belum bayar atau jika ditolak */}
                                    {(!isLunas && !isDibatalkan) && (
                                        <form onSubmit={handleUploadBukti} className="space-y-3 pt-2">
                                            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                                                {payment?.bukti_transfer_url
                                                    ? 'Unggah Ulang Bukti Transfer Baru'
                                                    : 'Unggah Bukti Transfer Sekarang'}
                                            </label>

                                            <div className="flex items-center gap-3">
                                                <input
                                                    type="file"
                                                    accept=".jpg,.jpeg,.png,.pdf"
                                                    onChange={(e) => setData('bukti_transfer', e.target.files?.[0] || null)}
                                                    className="block w-full text-xs text-stone-500 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#2F6B4F] file:text-white hover:file:bg-[#17302B] file:cursor-pointer"
                                                    required
                                                />
                                            </div>
                                            {errors.bukti_transfer && (
                                                <p className="text-xs text-rose-600 font-semibold">{errors.bukti_transfer}</p>
                                            )}

                                            <button
                                                type="submit"
                                                disabled={processing || !data.bukti_transfer}
                                                className="w-full py-3 px-4 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-95 disabled:opacity-50"
                                            >
                                                <Upload className="w-4 h-4" />
                                                <span>{processing ? 'Mengunggah Bukti...' : 'Kirim Bukti Pembayaran'}</span>
                                            </button>
                                        </form>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {/* Modal Konfirmasi Pembatalan Pesanan */}
            {showCancelModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17302B]/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="modal-cancel-title"
                >
                    {/* Backdrop click to close */}
                    <div
                        className="fixed inset-0"
                        onClick={() => !isCanceling && setShowCancelModal(false)}
                    />

                    <div className="relative bg-[#F6F2EA] border border-[#17302B]/15 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl z-10 space-y-5 animate-in zoom-in-95 duration-200">
                        {/* Close button */}
                        <button
                            type="button"
                            onClick={() => !isCanceling && setShowCancelModal(false)}
                            className="absolute top-5 right-5 p-2 rounded-full text-stone-400 hover:text-[#17302B] hover:bg-stone-200/60 transition-colors"
                            disabled={isCanceling}
                            aria-label="Tutup modal"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-[#EE7358]/15 border border-[#EE7358]/30 flex items-center justify-center shrink-0 text-[#EE7358]">
                                <AlertTriangle className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 id="modal-cancel-title" className="text-lg font-black text-[#17302B]">
                                    Batalkan Pesanan?
                                </h3>
                                <p className="text-xs text-stone-500 font-medium">
                                    Konfirmasi Pembatalan Transaksi
                                </p>
                            </div>
                        </div>

                        <div className="text-xs text-stone-600 bg-white p-4 rounded-2xl border border-stone-200/80 space-y-2 leading-relaxed">
                            <p>
                                Apakah Anda yakin ingin membatalkan pesanan <span className="font-bold text-[#17302B] font-mono">{pesanan.kode_pesanan}</span>?
                            </p>
                            <p className="text-stone-500 text-[11px]">
                                Stok lele yang telah direservasi untuk Anda akan otomatis dikembalikan ke kolam RW terdekat dan status pesanan akan berubah menjadi <b className="text-rose-600">Dibatalkan</b>.
                            </p>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowCancelModal(false)}
                                disabled={isCanceling}
                                className="px-5 py-2.5 rounded-full border border-stone-300 hover:border-stone-400 bg-white text-stone-700 text-xs font-bold transition-all shadow-xs disabled:opacity-50"
                            >
                                Kembali
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmBatalkan}
                                disabled={isCanceling}
                                className="px-5 py-2.5 rounded-full bg-[#EE7358] hover:bg-rose-600 text-white text-xs font-bold transition-all shadow-md active:scale-95 disabled:opacity-50 flex items-center gap-1.5"
                            >
                                {isCanceling ? (
                                    <span>Membatalkan...</span>
                                ) : (
                                    <span>Ya, Batalkan Pesanan</span>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <Footer className="hidden md:block" />
        </div>
    );
}
