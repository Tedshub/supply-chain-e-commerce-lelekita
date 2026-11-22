import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import SuperadminLayout from '@/Layouts/SuperadminLayout';
import { CreditCard, Search, Image as ImageIcon, X, CheckCircle, Clock, AlertTriangle, ShieldCheck, Banknote } from 'lucide-react';

interface PaymentData {
    id: number;
    order_id: number;
    kode_pesanan: string | null;
    customer_name: string | null;
    customer_email: string | null;
    rw_id?: number | null;
    rw_nama?: string | null;
    rw_bank?: string | null;
    gross_amount: number;
    gross_amount_format: string;
    status: {
        value: string;
        label: string;
    };
    metode: string | null;
    bukti_transfer_url: string | null;
    bukti_refund_url?: string | null;
    catatan_refund?: string | null;
    refunded_at?: string | null;
    refunded_by_nama?: string | null;
    dikonfirmasi_oleh_nama: string | null;
    dikonfirmasi_pada: string | null;
    catatan_admin: string | null;
    paid_at: string | null;
    created_at: string;
}

interface PembayaranIndexProps {
    payments: {
        data: PaymentData[];
        links: any[];
    };
    filters: {
        status: string;
        metode: string;
        search: string;
    };
}

export default function PembayaranIndex({ payments, filters }: PembayaranIndexProps) {
    const daftarPembayaran = payments.data || [];
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [metode, setMetode] = useState(filters.metode || '');
    const [previewBukti, setPreviewBukti] = useState<{ url: string; kode: string; customer: string } | null>(null);

    const handleApply = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('superadmin.payments.index'),
            { search, status, metode },
            { preserveState: true }
        );
    };

    return (
        <SuperadminLayout>
            <Head title="Verifikasi Pembayaran Manual RW — Superadmin LeleKita" />

            <div className="space-y-8 max-w-7xl">
                <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                        Verifikasi Manual Pembayaran RW
                    </span>
                    <h1 className="text-3xl font-black text-[#17302B] mt-1">
                        Monitoring Transaksi & Pembayaran
                    </h1>
                    <p className="text-sm text-stone-600 mt-1">
                        Monitoring transaksi pesanan lele, bukti transfer bank manual, dan pembayaran di tempat (COD) yang diverifikasi oleh Admin RW.
                    </p>
                </div>

                {/* Filter Bar */}
                <form
                    onSubmit={handleApply}
                    className="bg-white p-4 sm:p-6 rounded-3xl border border-[#17302B]/10 shadow-sm flex flex-col sm:flex-row items-center gap-3"
                >
                    <div className="flex-1 flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 w-full">
                        <Search className="w-4 h-4 text-stone-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari Kode Pesanan, Pembeli, atau Nama RW..."
                            className="bg-transparent border-none p-0 text-xs w-full focus:ring-0"
                        />
                    </div>

                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="rounded-2xl border-stone-200 text-xs w-full sm:w-auto"
                    >
                        <option value="">-- Semua Status --</option>
                        <option value="PENDING">Menunggu Pembayaran</option>
                        <option value="MENUNGGU_KONFIRMASI">Menunggu Konfirmasi Penjual</option>
                        <option value="SETTLEMENT">Lunas / Dikonfirmasi</option>
                        <option value="DENY">Ditolak Admin</option>
                        <option value="CANCEL">Dibatalkan</option>
                        <option value="REFUND">Dikembalikan (Refund)</option>
                    </select>

                    <select
                        value={metode}
                        onChange={(e) => setMetode(e.target.value)}
                        className="rounded-2xl border-stone-200 text-xs w-full sm:w-auto"
                    >
                        <option value="">-- Semua Metode --</option>
                        <option value="TRANSFER">Transfer Bank RW</option>
                        <option value="COD">Bayar di Tempat (COD)</option>
                    </select>

                    <button
                        type="submit"
                        className="px-5 py-2.5 rounded-2xl bg-[#17302B] hover:bg-[#2F6B4F] text-white text-xs font-bold w-full sm:w-auto shadow-xs active:scale-95 transition-all"
                    >
                        Terapkan Filter
                    </button>
                </form>

                {/* Table Data */}
                <div className="bg-white rounded-3xl border border-[#17302B]/10 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-[#F6F2EA] text-[#17302B] font-bold uppercase tracking-wider">
                                <tr>
                                    <th className="p-4">Kode Pesanan</th>
                                    <th className="p-4">Pembeli</th>
                                    <th className="p-4">Tujuan RW & Rekening</th>
                                    <th className="p-4">Metode Bayar</th>
                                    <th className="p-4">Total Tagihan</th>
                                    <th className="p-4">Status Pembayaran</th>
                                    <th className="p-4">Bukti Transfer</th>
                                    <th className="p-4">Verifikasi Admin RW</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                                {daftarPembayaran.map((p) => (
                                    <tr key={p.id} className="hover:bg-stone-50/80 transition-colors">
                                        <td className="p-4 font-mono font-bold text-[#17302B]">
                                            {p.kode_pesanan}
                                            <div className="text-[10px] font-normal text-stone-400 font-sans mt-0.5">
                                                {p.created_at}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="font-semibold text-stone-800">{p.customer_name}</div>
                                            <div className="text-[11px] text-stone-500">{p.customer_email}</div>
                                        </td>
                                        <td className="p-4">
                                            <span className="font-bold text-[#17302B] px-2.5 py-0.5 rounded-md bg-[#2F6B4F]/10 text-[11px] inline-block">
                                                {p.rw_nama || 'Kelompok Kolam RW'}
                                            </span>
                                            {p.rw_bank && (
                                                <div className="text-[10px] text-stone-500 mt-1 max-w-[200px] truncate" title={p.rw_bank}>
                                                    {p.rw_bank}
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <div className="inline-flex items-center gap-1.5 font-bold text-stone-700">
                                                {p.metode === 'COD' ? (
                                                    <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                                        <Banknote className="w-3.5 h-3.5 text-emerald-600" />
                                                        <span>COD</span>
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 text-[#2F6B4F] bg-[#8DBF6A]/10 px-2 py-0.5 rounded-md border border-[#8DBF6A]/30">
                                                        <CreditCard className="w-3.5 h-3.5 text-[#2F6B4F]" />
                                                        <span>Transfer Bank</span>
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-4 font-black text-[#2F6B4F] text-sm font-mono">
                                            {p.gross_amount_format}
                                        </td>
                                        <td className="p-4">
                                            <span
                                                className={`px-2.5 py-1 rounded-full font-bold text-[10px] inline-flex items-center gap-1 ${
                                                    p.status.value === 'REFUND'
                                                        ? 'bg-purple-100 text-purple-800'
                                                        : p.status.value === 'SETTLEMENT'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : p.status.value === 'MENUNGGU_KONFIRMASI'
                                                        ? 'bg-blue-100 text-blue-800'
                                                        : p.status.value === 'PENDING'
                                                        ? 'bg-amber-100 text-amber-800'
                                                        : 'bg-rose-100 text-rose-800'
                                                }`}
                                            >
                                                {p.status.value === 'REFUND' && <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />}
                                                {p.status.value === 'SETTLEMENT' && <CheckCircle className="w-3 h-3 text-emerald-600" />}
                                                {p.status.value === 'MENUNGGU_KONFIRMASI' && <Clock className="w-3 h-3 text-blue-600 animate-pulse" />}
                                                {p.status.value === 'PENDING' && <Clock className="w-3 h-3 text-amber-600" />}
                                                {p.status.value === 'DENY' && <AlertTriangle className="w-3 h-3 text-rose-600" />}
                                                <span>{p.status.label}</span>
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex flex-col gap-1 items-start">
                                                {p.bukti_transfer_url && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setPreviewBukti({
                                                                url: p.bukti_transfer_url!,
                                                                kode: p.kode_pesanan || '',
                                                                customer: p.customer_name || '',
                                                            })
                                                        }
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white font-bold text-[11px] shadow-2xs transition-all cursor-pointer"
                                                    >
                                                        <ImageIcon className="w-3.5 h-3.5 text-[#8DBF6A]" />
                                                        <span>Lihat Bukti Bayar</span>
                                                    </button>
                                                )}
                                                {p.bukti_refund_url && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setPreviewBukti({
                                                                url: p.bukti_refund_url!,
                                                                kode: p.kode_pesanan || '',
                                                                customer: `${p.customer_name} (Bukti Refund)`,
                                                            })
                                                        }
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-purple-100 hover:bg-purple-200 text-purple-800 font-bold text-[11px] transition-all cursor-pointer"
                                                    >
                                                        <ImageIcon className="w-3.5 h-3.5 text-purple-600" />
                                                        <span>Lihat Bukti Refund</span>
                                                    </button>
                                                )}
                                                {!p.bukti_transfer_url && !p.bukti_refund_url && (
                                                    <span className="text-stone-400 text-[11px] italic">
                                                        {p.metode === 'COD' ? 'Bayar Tunai di Kolam' : 'Belum diunggah'}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            {p.dikonfirmasi_oleh_nama ? (
                                                <div className="space-y-0.5">
                                                    <div className="font-bold text-[#17302B] flex items-center gap-1">
                                                        <ShieldCheck className="w-3.5 h-3.5 text-[#2F6B4F]" />
                                                        <span>{p.dikonfirmasi_oleh_nama}</span>
                                                    </div>
                                                    {p.dikonfirmasi_pada && (
                                                        <div className="text-[10px] text-stone-500">
                                                            {p.dikonfirmasi_pada}
                                                        </div>
                                                    )}
                                                    {p.catatan_admin && (
                                                        <div className="text-[10px] text-amber-800 bg-amber-50 p-1.5 rounded-md border border-amber-200 mt-1 max-w-[200px]">
                                                            <strong>Catatan:</strong> {p.catatan_admin}
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-stone-400 text-[11px] italic">
                                                    Menunggu tindakan Admin RW
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {daftarPembayaran.length === 0 && (
                                    <tr>
                                        <td colSpan={8} className="p-8 text-center text-stone-400 text-xs">
                                            Tidak ditemukan data pembayaran yang sesuai dengan kriteria filter.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal Preview Bukti Pembayaran */}
            {previewBukti && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
                    onClick={() => setPreviewBukti(null)}
                >
                    <div
                        className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl border border-stone-200 space-y-4 relative animate-in zoom-in-95 duration-200"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                            <div>
                                <h3 className="font-bold text-sm text-[#17302B]">
                                    Bukti Transfer Pembeli
                                </h3>
                                <p className="text-xs text-stone-500">
                                    Pesanan: {previewBukti.kode} ({previewBukti.customer})
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPreviewBukti(null)}
                                className="p-1.5 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-100 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="rounded-2xl overflow-hidden bg-stone-100 border border-stone-200 flex items-center justify-center min-h-[260px] max-h-[420px]">
                            <img
                                src={previewBukti.url}
                                alt="Bukti Transfer Pembayaran"
                                className="w-full h-auto max-h-[400px] object-contain rounded-xl"
                            />
                        </div>

                        <div className="flex justify-between items-center pt-2">
                            <a
                                href={previewBukti.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs font-bold text-[#2F6B4F] hover:underline"
                            >
                                Buka Ukuran Penuh ↗
                            </a>
                            <button
                                type="button"
                                onClick={() => setPreviewBukti(null)}
                                className="px-5 py-2 rounded-full bg-[#17302B] text-white text-xs font-bold hover:bg-[#2F6B4F] transition-all"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </SuperadminLayout>
    );
}
