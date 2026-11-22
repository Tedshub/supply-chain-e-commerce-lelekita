import { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import SuperadminLayout from '@/Layouts/SuperadminLayout';
import { Product } from '@/types';
import { Fish, Plus, Edit2, X, Check, Upload, Image as ImageIcon } from 'lucide-react';

interface ProductIndexProps {
    products: {
        data: Product[];
        links: any[];
    };
}

export default function ProdukIndex({ products }: ProductIndexProps) {
    const daftarProduk = products.data || [];
    const [modal, setModal] = useState(false);
    const [editProduk, setEditProduk] = useState<Product | null>(null);
    const [previewGambar, setPreviewGambar] = useState<string | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        nama: '',
        deskripsi: '',
        harga: 28000,
        satuan: 'kg',
        kg_per_unit: 1.0,
        label: '',
        gambar: null as File | null,
    });

    const bukaModalTambah = () => {
        reset();
        setEditProduk(null);
        setPreviewGambar('/lele.png');
        setModal(true);
    };

    const bukaModalEdit = (p: Product) => {
        setEditProduk(p);
        setData({
            nama: p.nama,
            deskripsi: p.deskripsi || '',
            harga: p.harga,
            satuan: p.satuan,
            kg_per_unit: p.kg_per_unit,
            label: p.label || '',
            gambar: null,
        });
        setPreviewGambar(p.gambar || '/lele.png');
        setModal(true);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData('gambar', file);
            setPreviewGambar(URL.createObjectURL(file));
        }
    };

    const submitForm = (e: React.FormEvent) => {
        e.preventDefault();
        if (editProduk) {
            router.post(
                route('superadmin.products.update', editProduk.id),
                {
                    ...data,
                    _method: 'put',
                },
                {
                    forceFormData: true,
                    onSuccess: () => {
                        setModal(false);
                        reset();
                    },
                }
            );
        } else {
            post(route('superadmin.products.store'), {
                forceFormData: true,
                onSuccess: () => {
                    setModal(false);
                    reset();
                },
            });
        }
    };

    const handleToggle = (p: Product) => {
        router.post(route('superadmin.products.toggle', p.id));
    };

    return (
        <SuperadminLayout>
            <Head title="Manajemen Produk & Harga — Superadmin LeleKita" />

            <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                            Master Katalog Lele
                        </span>
                        <h1 className="text-3xl font-black text-[#17302B] mt-1">
                            Produk & Standar Harga
                        </h1>
                        <p className="text-sm text-stone-600 mt-1">
                            Kelola varian lele segar, penetapan harga jual resmi, dan satuan berat standar.
                        </p>
                    </div>

                    <button
                        onClick={bukaModalTambah}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white text-xs font-bold shadow-md transition-all active:scale-95"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Tambah Produk Baru</span>
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {daftarProduk.map((p) => (
                        <div
                            key={p.id}
                            className="bg-white p-6 rounded-3xl border border-[#17302B]/10 shadow-sm flex flex-col justify-between space-y-4"
                        >
                            <div className="space-y-3">
                                <div className="w-full h-36 rounded-2xl bg-[#17302B] relative overflow-hidden flex items-center justify-center">
                                    <img
                                        src={p.gambar || '/lele.png'}
                                        alt={p.nama}
                                        className="w-full h-full object-cover"
                                    />
                                    {p.label && (
                                        <span className="absolute top-3 left-3 text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#EE7358] text-white shadow-xs">
                                            {p.label}
                                        </span>
                                    )}
                                </div>

                                <div>
                                    <h3 className="font-extrabold text-lg text-[#17302B]">{p.nama}</h3>
                                    <p className="text-xs text-stone-500 mt-1 line-clamp-2">
                                        {p.deskripsi}
                                    </p>
                                </div>

                                <div className="p-3 rounded-2xl bg-[#F6F2EA] flex items-center justify-between">
                                    <span className="text-xs text-stone-600">Harga Jual:</span>
                                    <span className="text-lg font-black text-[#2F6B4F]">
                                        {p.harga_format} / {p.satuan}
                                    </span>
                                </div>

                                <div className="text-xs text-stone-600">
                                    Bobot: <b>{p.kg_per_unit} kg per unit</b>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-2">
                                <button
                                    onClick={() => handleToggle(p)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-bold ${p.is_active
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : 'bg-stone-100 text-stone-500'
                                        }`}
                                >
                                    {p.is_active ? 'Aktif' : 'Nonaktif'}
                                </button>

                                <button
                                    onClick={() => bukaModalEdit(p)}
                                    className="px-4 py-1.5 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white text-xs font-bold"
                                >
                                    Edit
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Modal Tambah / Edit */}
            {modal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-200 space-y-5">
                        <div className="flex items-center justify-between">
                            <h3 className="font-bold text-lg text-[#17302B]">
                                {editProduk ? `Edit ${editProduk.nama}` : 'Tambah Produk Baru'}
                            </h3>
                            <button
                                onClick={() => setModal(false)}
                                className="p-1 text-stone-400 hover:text-stone-700 rounded-full"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={submitForm} className="space-y-4">
                            {/* Upload Gambar Produk */}
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                    Foto / Gambar Produk (Penyimpanan Privat)
                                </label>
                                <div className="flex items-center gap-4 p-3 rounded-2xl bg-[#F6F2EA]/60 border border-stone-200">
                                    <div className="w-20 h-20 rounded-xl bg-stone-100 border border-stone-200 overflow-hidden shrink-0 flex items-center justify-center">
                                        {previewGambar ? (
                                            <img
                                                src={previewGambar}
                                                alt="Preview"
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <ImageIcon className="w-8 h-8 text-stone-400" />
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <input
                                            type="file"
                                            accept="image/png,image/jpeg,image/webp"
                                            onChange={handleFileChange}
                                            className="block w-full text-xs text-stone-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#17302B] file:text-white hover:file:bg-[#2F6B4F] file:cursor-pointer"
                                        />
                                        <p className="text-[11px] text-stone-500 mt-1">
                                            Format: JPG, PNG, WEBP (Maks 3 MB). Disimpan privat di storage/app/private/products.
                                        </p>
                                        {errors.gambar && (
                                            <p className="text-xs text-rose-600 font-semibold mt-1">{errors.gambar}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                    Nama Produk
                                </label>
                                <input
                                    type="text"
                                    value={data.nama}
                                    onChange={(e) => setData('nama', e.target.value)}
                                    className="w-full rounded-2xl border-stone-200 text-sm"
                                    required
                                />
                                {errors.nama && <p className="text-xs text-rose-600 font-semibold">{errors.nama}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                    Deskripsi Produk
                                </label>
                                <textarea
                                    value={data.deskripsi}
                                    onChange={(e) => setData('deskripsi', e.target.value)}
                                    rows={2}
                                    className="w-full rounded-2xl border-stone-200 text-sm"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                        Harga Satuan (Rp)
                                    </label>
                                    <input
                                        type="number"
                                        value={data.harga}
                                        onChange={(e) => setData('harga', parseInt(e.target.value) || 0)}
                                        className="w-full rounded-2xl border-stone-200 text-sm font-bold"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                        Satuan (e.g. kg / paket)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.satuan}
                                        onChange={(e) => setData('satuan', e.target.value)}
                                        className="w-full rounded-2xl border-stone-200 text-sm"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                        Bobot (kg per unit)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        value={data.kg_per_unit}
                                        onChange={(e) => setData('kg_per_unit', parseFloat(e.target.value) || 0)}
                                        className="w-full rounded-2xl border-stone-200 text-sm font-bold"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                        Label Pill (Opsional)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.label}
                                        onChange={(e) => setData('label', e.target.value)}
                                        placeholder="Paling laris / Siap masak"
                                        className="w-full rounded-2xl border-stone-200 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setModal(false)}
                                    className="px-5 py-2.5 rounded-full border border-stone-200 text-xs font-bold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-6 py-2.5 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white text-xs font-bold shadow-md disabled:opacity-50"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan Produk'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </SuperadminLayout>
    );
}
