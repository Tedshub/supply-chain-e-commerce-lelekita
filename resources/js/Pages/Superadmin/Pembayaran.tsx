import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import SuperadminLayout from '@/Layouts/SuperadminLayout';
import { CreditCard, Search, Code, X } from 'lucide-react';

interface PaymentData {
    id: number;
    order_id: number;
    kode_pesanan: string | null;
    customer_name: string | null;
    rw_id?: number | null;
    rw_nama?: string | null;
    rw_bank?: string | null;
    midtrans_order_id: string;
    gross_amount: number;
    gross_amount_format: string;
    status: {
        value: string;
        label: string;
    };
    metode: string | null;
    payload_notifikasi: Record<string, any> | null;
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
        search: string;
    };
}

export default function PembayaranIndex({ payments, filters }: PembayaranIndexProps) {
    const daftarPembayaran = payments.data || [];
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [payloadDetail, setPayloadDetail] = useState<Record<string, any> | null>(null);

    const handleApply = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(route('superadmin.payments.index'), { search, status }, { preserveState: true });
    };

    return (
        <SuperadminLayout>
            <Head title="Manajemen Pembayaran Midtrans — Superadmin LeleKita" />

            <div className="space-y-8">
                <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                        Gerbang Pembayaran Midtrans
                    </span>
                    <h1 className="text-3xl font-black text-[#17302B] mt-1">
                        Log & Status Pembayaran
                    </h1>
                    <p className="text-sm text-stone-600 mt-1">
                        Seluruh transaksi diproses via Midtrans Snap. Status final ditentukan oleh Webhook HTTP Notification.
                    </p>
                </div>

                {/* Filter */}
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
                            placeholder="Cari Midtrans Order ID atau Kode Pesanan..."
                            className="bg-transparent border-none p-0 text-xs w-full focus:ring-0"
                        />
                    </div>

                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="rounded-2xl border-stone-200 text-xs w-full sm:w-auto"
                    >
                        <option value="">-- Semua Status Pembayaran --</option>
                        <option value="PENDING">Pending (Menunggu)</option>
                        <option value="SETTLEMENT">Settlement (Berhasil)</option>
                        <option value="CANCEL">Cancel (Dibatalkan)</option>
                        <option value="EXPIRE">Expire (Kedaluwarsa)</option>
                        <option value="REFUND">Refund (Pengembalian)</option>
                    </select>

                    <button
                        type="submit"
                        className="px-5 py-2.5 rounded-2xl bg-[#17302B] hover:bg-[#2F6B4F] text-white text-xs font-bold w-full sm:w-auto shadow-xs"
                    >
                        Filter
                    </button>
                </form>

                {/* Table */}
                <div className="bg-white rounded-3xl border border-[#17302B]/10 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-[#F6F2EA] text-[#17302B] font-bold uppercase tracking-wider">
                                <tr>
                                    <th className="p-4">Midtrans Order ID</th>
                                    <th className="p-4">Pesanan / Pembeli</th>
                                    <th className="p-4">Penerima (RW)</th>
                                    <th className="p-4">Nominal</th>
                                    <th className="p-4">Metode</th>
                                    <th className="p-4">Status Midtrans</th>
                                    <th className="p-4">Waktu Bayar</th>
                                    <th className="p-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                                {daftarPembayaran.map((p) => (
                                    <tr key={p.id} className="hover:bg-stone-50">
                                        <td className="p-4 font-mono font-bold text-[#17302B]">
                                            {p.midtrans_order_id}
                                        </td>
                                        <td className="p-4">
                                            <div className="font-semibold text-stone-800">{p.kode_pesanan}</div>
                                            <div className="text-[11px] text-stone-500">{p.customer_name}</div>
                                        </td>
                                        <td className="p-4">
                                            <span className="font-bold text-[#17302B] px-2 py-0.5 rounded-md bg-[#2F6B4F]/10 text-[11px] inline-block">
                                                {p.rw_nama || 'Kas Pusat Kelurahan'}
                                            </span>
                                            {p.rw_bank && (
                                                <div className="text-[10px] text-stone-500 mt-1 truncate max-w-[180px]" title={p.rw_bank}>
                                                    {p.rw_bank}
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-4 font-black text-[#2F6B4F]">
                                            {p.gross_amount_format}
                                        </td>
                                        <td className="p-4 font-semibold text-stone-700">
                                            {p.metode ? p.metode.toUpperCase() : '-'}
                                        </td>
                                        <td className="p-4">
                                            <span
                                                className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${p.status.value === 'SETTLEMENT'
                                                    ? 'bg-emerald-100 text-emerald-800'
                                                    : p.status.value === 'PENDING'
                                                        ? 'bg-amber-100 text-amber-800'
                                                        : 'bg-rose-100 text-rose-800'
                                                    }`}
                                            >
                                                {p.status.label}
                                            </span>
                                        </td>
                                        <td className="p-4 text-stone-500">
                                            {p.paid_at || p.created_at}
                                        </td>
                                        <td className="p-4 text-right">
                                            {p.payload_notifikasi ? (
                                                <button
                                                    onClick={() => setPayloadDetail(p.payload_notifikasi)}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-[11px]"
                                                >
                                                    <Code className="w-3.5 h-3.5" />
                                                    <span>Payload JSON</span>
                                                </button>
                                            ) : (
                                                <span className="text-stone-300 text-[11px]">-</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal Inspect Payload JSON */}
            {payloadDetail && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-stone-200 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="font-bold text-base text-[#17302B]">
                                Midtrans Webhook Notification Payload
                            </h3>
                            <button
                                onClick={() => setPayloadDetail(null)}
                                className="p-1 text-stone-400 hover:text-stone-700 rounded-full"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <pre className="p-4 rounded-2xl bg-stone-900 text-emerald-400 font-mono text-xs overflow-x-auto max-h-96">
                            {JSON.stringify(payloadDetail, null, 2)}
                        </pre>

                        <div className="flex justify-end">
                            <button
                                onClick={() => setPayloadDetail(null)}
                                className="px-5 py-2 rounded-full bg-[#17302B] text-white text-xs font-bold"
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
