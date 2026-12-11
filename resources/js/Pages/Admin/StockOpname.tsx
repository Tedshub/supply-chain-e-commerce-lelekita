import { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { StockOpname as StockOpnameType } from '@/types';
import {
    ClipboardCheck,
    Scale,
    AlertCircle,
    Calendar,
    ArrowDownUp,
} from 'lucide-react';

interface ProductStock {
    id: number;
    nama: string;
    satuan: string;
    stok_kg: number;
    stok_dipesan_kg: number;
    stok_tersedia: number;
}

interface StockOpnameProps {
    rw: {
        id: number;
        nama: string;
    };
    products_stock: ProductStock[];
    opname_history: {
        data: any[];
        links: any[];
    };
}

export default function StockOpname({ rw, products_stock, opname_history }: StockOpnameProps) {
    const riwayat = opname_history.data || [];

    const [produkTerpilih, setProdukTerpilih] = useState<ProductStock>(products_stock[0]);

    const { data, setData, post, processing, errors, reset } = useForm({
        product_id: products_stock[0]?.id || '',
        stok_fisik: products_stock[0] ? String(Math.round(products_stock[0].stok_kg)) : '',
        catatan: '',
        force: false,
    });

    const handleGantiProduk = (id: number) => {
        const p = products_stock.find((it) => it.id === id);
        if (p) {
            setProdukTerpilih(p);
            setData((prev) => ({
                ...prev,
                product_id: p.id,
                stok_fisik: String(Math.round(p.stok_kg)),
            }));
        }
    };

    const stokFisikStr = String(data.stok_fisik).trim();
    const isStokKosong = stokFisikStr === '' || !/^\d+$/.test(stokFisikStr);
    const stokFisikNum = isStokKosong ? 0 : parseInt(stokFisikStr, 10);

    const selisih = isStokKosong || !produkTerpilih
        ? 0
        : Math.round((stokFisikNum - produkTerpilih.stok_kg) * 100) / 100;
    const adaSelisih = !isStokKosong && Math.abs(selisih) > 0.001;
    const diBawahReservasi = !isStokKosong && produkTerpilih ? stokFisikNum < produkTerpilih.stok_dipesan_kg : false;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isStokKosong) return;
        post(route('admin.stock_opname.store'), {
            onSuccess: () => {
                reset('catatan', 'force');
            },
        });
    };

    return (
        <AdminLayout>
            <Head title={`Stock Opname — ${rw.nama}`} />

            <div className="space-y-8">
                <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                        Inventaris & Fisik Kolam
                    </span>
                    <h1 className="text-3xl font-black text-[#17302B] mt-1">
                        Stock Opname {rw.nama}
                    </h1>
                    <p className="text-sm text-stone-600 mt-1">
                        Sesuaikan catatan stok sistem dengan hasil penimbangan fisik lele di kolam warga secara berkala.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Form Input Opname */}
                    <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-6">
                        <div className="flex items-center gap-2 font-bold text-lg text-[#17302B]">
                            <Scale className="w-5 h-5 text-[#2F6B4F]" />
                            <span>Form Input Penimbangan Fisik</span>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                    Pilih Produk Lele
                                </label>
                                <select
                                    value={data.product_id}
                                    onChange={(e) => handleGantiProduk(Number(e.target.value))}
                                    className="w-full rounded-2xl border-stone-200 focus:border-[#2F6B4F] focus:ring-[#2F6B4F] text-sm"
                                >
                                    {products_stock.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.nama}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Ringkasan status stok saat ini */}
                            <div className="p-4 rounded-2xl bg-[#F6F2EA] space-y-2 text-xs">
                                <div className="flex justify-between text-stone-600">
                                    <span>Stok Sistem Saat Ini:</span>
                                    <span className="font-bold text-[#17302B]">{produkTerpilih.stok_kg} kg</span>
                                </div>
                                <div className="flex justify-between text-stone-600">
                                    <span>Sedang Di-Reserve (Pesanan Aktif):</span>
                                    <span className="font-bold text-[#EE7358]">{produkTerpilih.stok_dipesan_kg} kg</span>
                                </div>
                                <div className="flex justify-between text-stone-600 pt-1 border-t border-stone-200 font-bold">
                                    <span>Stok Tersedia Saat Ini:</span>
                                    <span className="text-[#2F6B4F]">{produkTerpilih.stok_tersedia} kg</span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                    Hasil Timbangan Fisik Aktual (kg)
                                </label>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={data.stok_fisik}
                                    onChange={(e) => setData('stok_fisik', e.target.value.replace(/[^0-9]/g, ''))}
                                    placeholder="Masukkan jumlah stok (bilangan bulat)"
                                    className="w-full rounded-2xl border-stone-200 focus:border-[#2F6B4F] focus:ring-[#2F6B4F] text-lg font-bold"
                                    required
                                />
                                {errors.stok_fisik && (
                                    <p className="text-xs text-rose-600 font-semibold mt-1">{errors.stok_fisik}</p>
                                )}
                            </div>

                            {/* Info Selisih Otomatis */}
                            <div className="p-4 rounded-2xl border flex items-center justify-between text-xs font-bold bg-stone-50 border-stone-200">
                                <span>Kalkulasi Selisih (Fisik - Sistem):</span>
                                <span
                                    className={`text-sm px-2.5 py-0.5 rounded-full ${
                                        selisih === 0
                                            ? 'bg-stone-200 text-stone-700'
                                            : selisih > 0
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : 'bg-rose-100 text-rose-800'
                                    }`}
                                >
                                    {selisih > 0 ? `+${selisih}` : selisih} kg
                                </span>
                            </div>

                            {/* Peringatan jika di bawah reservasi */}
                            {diBawahReservasi && (
                                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs space-y-2">
                                    <div className="flex items-center gap-1.5 font-bold">
                                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                                        <span>Peringatan Stok di Bawah Pesanan Aktif</span>
                                    </div>
                                    <p className="leading-relaxed">
                                        Stok fisik yang Anda masukkan ({data.stok_fisik} kg) lebih kecil dari lele yang sedang di-reserve ({produkTerpilih.stok_dipesan_kg} kg).
                                    </p>
                                    <label className="flex items-center gap-2 font-bold cursor-pointer pt-1">
                                        <input
                                            type="checkbox"
                                            checked={data.force}
                                            onChange={(e) => setData('force', e.target.checked)}
                                            className="rounded text-rose-600 focus:ring-rose-500"
                                        />
                                        <span>Saya yakin dan bertanggung jawab atas selisih ini</span>
                                    </label>
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                    Catatan / Alasan Selisih {adaSelisih && <span className="text-[#EE7358]">(Wajib)</span>}
                                </label>
                                <textarea
                                    value={data.catatan}
                                    onChange={(e) => setData('catatan', e.target.value)}
                                    rows={3}
                                    placeholder={adaSelisih ? "Contoh: Ada penyusutan bobot air 3 kg, atau panen baru kolam 2..." : "Catatan kondisi kolam..."}
                                    className="w-full rounded-2xl border-stone-200 focus:border-[#2F6B4F] focus:ring-[#2F6B4F] text-sm"
                                    required={adaSelisih}
                                />
                                {errors.catatan && (
                                    <p className="text-xs text-rose-600 font-semibold mt-1">{errors.catatan}</p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing || isStokKosong}
                                className="w-full py-3.5 px-4 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white font-extrabold text-sm shadow-md transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                            >
                                {processing ? 'Menyimpan Opname...' : 'Simpan Stock Opname & Update Stok'}
                            </button>
                        </form>
                    </div>

                    {/* Riwayat Opname Terakhir */}
                    <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-[#17302B]">
                                Riwayat Stock Opname
                            </h2>
                            <span className="text-xs text-stone-500">Tercatat di sistem</span>
                        </div>

                        {riwayat.length === 0 ? (
                            <div className="text-center py-12 text-stone-400 text-xs">
                                Belum ada riwayat stock opname untuk RW ini.
                            </div>
                        ) : (
                            <div className="divide-y divide-stone-100">
                                {riwayat.map((op) => (
                                    <div key={op.id} className="py-4 space-y-1.5 text-xs">
                                        <div className="flex items-center justify-between">
                                            <div className="font-bold text-sm text-[#17302B]">
                                                {op.product_nama}
                                            </div>
                                            <span
                                                className={`font-mono font-bold px-2 py-0.5 rounded-full ${
                                                    op.selisih === 0
                                                        ? 'bg-stone-100 text-stone-700'
                                                        : op.selisih > 0
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : 'bg-rose-100 text-rose-800'
                                                }`}
                                            >
                                                Selisih: {op.selisih > 0 ? `+${op.selisih}` : op.selisih} kg
                                            </span>
                                        </div>

                                        <div className="text-stone-500 flex items-center gap-3">
                                            <span>Sistem: {op.stok_sistem} kg</span>
                                            <span>→</span>
                                            <span className="font-bold text-stone-800">Fisik: {op.stok_fisik} kg</span>
                                            <span>·</span>
                                            <span>Oleh: {op.dilakukan_oleh}</span>
                                        </div>

                                        {op.catatan && (
                                            <p className="text-stone-600 bg-stone-50 p-2 rounded-xl italic">
                                                "{op.catatan}"
                                            </p>
                                        )}

                                        <div className="text-[11px] text-stone-400">
                                            Tanggal: {op.tanggal}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
