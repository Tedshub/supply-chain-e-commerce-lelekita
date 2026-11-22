import { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import SuperadminLayout from '@/Layouts/SuperadminLayout';
import PetaLeaflet from '@/Components/PetaLeaflet';
import { Rw } from '@/types';
import { Network, Plus, MapPin, Check, X, Phone, Clock } from 'lucide-react';

interface RwIndexProps {
    rws: {
        data: Rw[];
        links: any[];
    };
}

export default function RwIndex({ rws }: RwIndexProps) {
    const daftarRw = rws.data || [];
    const [modalTambah, setModalTambah] = useState(false);
    const [editRw, setEditRw] = useState<Rw | null>(null);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        nama: '',
        alamat: '',
        latitude: -6.2297,
        longitude: 106.8584,
        kontak: '',
        jam_buka: '08:00',
        jam_tutup: '17:00',
        deskripsi: '',
    });

    const bukaModalTambah = () => {
        reset();
        setEditRw(null);
        setModalTambah(true);
    };

    const bukaModalEdit = (rw: Rw) => {
        setEditRw(rw);
        setData({
            nama: rw.nama,
            alamat: rw.alamat,
            latitude: rw.latitude,
            longitude: rw.longitude,
            kontak: rw.kontak || '',
            jam_buka: (rw.jam_buka || '08:00').slice(0, 5),
            jam_tutup: (rw.jam_tutup || '17:00').slice(0, 5),
            deskripsi: rw.deskripsi || '',
        });
        setModalTambah(true);
    };

    const submitForm = (e: React.FormEvent) => {
        e.preventDefault();
        if (editRw) {
            put(route('superadmin.rw.update', editRw.id), {
                onSuccess: () => {
                    setModalTambah(false);
                    reset();
                },
            });
        } else {
            post(route('superadmin.rw.store'), {
                onSuccess: () => {
                    setModalTambah(false);
                    reset();
                },
            });
        }
    };

    const handleToggle = (rw: Rw) => {
        if (confirm(`Ubah status aktif RW ${rw.nama}?`)) {
            router.post(route('superadmin.rw.toggle', rw.id));
        }
    };

    return (
        <SuperadminLayout>
            <Head title="Manajemen Jaringan RW — Superadmin LeleKita" />

            <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                            Titik Bioflok Komunitas
                        </span>
                        <h1 className="text-3xl font-black text-[#17302B] mt-1">
                            Manajemen Jaringan RW
                        </h1>
                        <p className="text-sm text-stone-600 mt-1">
                            Daftarkan RW baru, kelola titik koordinat latitude/longitude, dan pantau status kolam warga.
                        </p>
                    </div>

                    <button
                        onClick={bukaModalTambah}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white text-xs font-bold shadow-md transition-all active:scale-95"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Tambah RW Baru</span>
                    </button>
                </div>

                {/* Grid RW Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {daftarRw.map((rw) => (
                        <div
                            key={rw.id}
                            className="bg-white p-6 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-4 flex flex-col justify-between"
                        >
                            <div className="space-y-3">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-extrabold text-lg text-[#17302B]">
                                                {rw.nama}
                                            </h3>
                                            <span
                                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                                    rw.is_active
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : 'bg-stone-100 text-stone-500'
                                                }`}
                                            >
                                                {rw.is_active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-stone-600 mt-1">{rw.alamat}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-xs text-stone-600 pt-2 border-t border-stone-100">
                                    <div className="flex items-center gap-1.5">
                                        <Phone className="w-3.5 h-3.5 text-[#2F6B4F]" />
                                        <span>{rw.kontak || '-'}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Clock className="w-3.5 h-3.5 text-[#2F6B4F]" />
                                        <span>{rw.jam_pengambilan}</span>
                                    </div>
                                </div>

                                <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 text-xs font-mono">
                                    <div>Lat: {rw.latitude} | Lng: {rw.longitude}</div>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-stone-100 flex items-center justify-end gap-2">
                                <button
                                    onClick={() => handleToggle(rw)}
                                    className="px-3.5 py-1.5 rounded-full border border-stone-200 text-xs font-bold text-stone-700 hover:bg-stone-100"
                                >
                                    {rw.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                </button>

                                <button
                                    onClick={() => bukaModalEdit(rw)}
                                    className="px-4 py-1.5 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white text-xs font-bold"
                                >
                                    Edit RW & Koordinat
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Modal Tambah / Edit RW */}
            {modalTambah && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl border border-stone-200 space-y-5 my-8">
                        <div className="flex items-center justify-between">
                            <h3 className="font-bold text-lg text-[#17302B]">
                                {editRw ? `Edit Data ${editRw.nama}` : 'Tambah Titik RW Baru'}
                            </h3>
                            <button
                                onClick={() => setModalTambah(false)}
                                className="p-1 text-stone-400 hover:text-stone-700 rounded-full"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={submitForm} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                    Nama RW (Contoh: RW 08 Sukamaju)
                                </label>
                                <input
                                    type="text"
                                    value={data.nama}
                                    onChange={(e) => setData('nama', e.target.value)}
                                    className="w-full rounded-2xl border-stone-200 text-sm focus:border-[#2F6B4F] focus:ring-[#2F6B4F]"
                                    required
                                />
                                {errors.nama && <p className="text-xs text-rose-600 font-semibold">{errors.nama}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                    Alamat Kolam Lengkap
                                </label>
                                <textarea
                                    value={data.alamat}
                                    onChange={(e) => setData('alamat', e.target.value)}
                                    rows={2}
                                    className="w-full rounded-2xl border-stone-200 text-sm focus:border-[#2F6B4F] focus:ring-[#2F6B4F]"
                                    required
                                />
                                {errors.alamat && <p className="text-xs text-rose-600 font-semibold">{errors.alamat}</p>}
                            </div>

                            <div className="space-y-1">
                                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                    Kontak (HP/WA)
                                </label>
                                <input
                                    type="text"
                                    value={data.kontak}
                                    onChange={(e) => setData('kontak', e.target.value)}
                                    className="w-full rounded-2xl border-stone-200 text-sm"
                                    required
                                />
                                {errors.kontak && <p className="text-xs text-rose-600 font-semibold">{errors.kontak}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                        Jam Buka
                                    </label>
                                    <input
                                        type="time"
                                        value={data.jam_buka}
                                        onChange={(e) => setData('jam_buka', e.target.value)}
                                        className="w-full rounded-2xl border-stone-200 text-sm font-mono font-bold"
                                        required
                                    />
                                    {errors.jam_buka && <p className="text-xs text-rose-600 font-semibold">{errors.jam_buka}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                                        Jam Tutup
                                    </label>
                                    <input
                                        type="time"
                                        value={data.jam_tutup}
                                        onChange={(e) => setData('jam_tutup', e.target.value)}
                                        className="w-full rounded-2xl border-stone-200 text-sm font-mono font-bold"
                                        required
                                    />
                                    {errors.jam_tutup && <p className="text-xs text-rose-600 font-semibold">{errors.jam_tutup}</p>}
                                </div>
                            </div>

                            <div className="space-y-2 pt-2">
                                <label className="block text-xs font-bold uppercase tracking-wider text-[#2F6B4F]">
                                    Pilih Titik Lokasi RW di Peta
                                </label>
                                <PetaLeaflet
                                    center={[data.latitude, data.longitude]}
                                    allowPickLocation={true}
                                    onPilihTitik={(lat, lng) => {
                                        setData((prev) => ({ ...prev, latitude: lat, longitude: lng }));
                                    }}
                                    markers={[
                                        {
                                            id: 'point-preview',
                                            latitude: data.latitude,
                                            longitude: data.longitude,
                                            title: data.nama || 'Titik RW',
                                        },
                                    ]}
                                    className="h-56 w-full rounded-2xl border border-stone-200"
                                />

                                <div className="grid grid-cols-2 gap-3 text-xs">
                                    <div>
                                        <label className="text-stone-500 font-mono">Latitude:</label>
                                        <input
                                            type="number"
                                            step="0.0000001"
                                            value={data.latitude}
                                            onChange={(e) => setData('latitude', parseFloat(e.target.value) || 0)}
                                            className="w-full rounded-xl border-stone-200 text-xs font-mono"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="text-stone-500 font-mono">Longitude:</label>
                                        <input
                                            type="number"
                                            step="0.0000001"
                                            value={data.longitude}
                                            onChange={(e) => setData('longitude', parseFloat(e.target.value) || 0)}
                                            className="w-full rounded-xl border-stone-200 text-xs font-mono"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
                                <button
                                    type="button"
                                    onClick={() => setModalTambah(false)}
                                    className="px-5 py-2.5 rounded-full border border-stone-200 text-xs font-bold text-stone-700"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-6 py-2.5 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white text-xs font-bold shadow-md disabled:opacity-50"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan Data RW'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </SuperadminLayout>
    );
}
