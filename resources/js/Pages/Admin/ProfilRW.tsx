import { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import PetaLeaflet from '@/Components/PetaLeaflet';
import { Rw } from '@/types';
import { MapPin, Navigation, Building2, CreditCard, Clock } from 'lucide-react';

interface ProfilRWProps {
    rw: { data: Rw };
}

export default function ProfilRW({ rw }: ProfilRWProps) {
    const dataRw = rw.data;

    // Parsing jam operasional dari database (e.g. "08:00 - 17:00 WIB")
    const parseJam = (val: string) => {
        const match = (val || '').match(/(\d{2}:\d{2})\s*-\s*(\d{2}:\d{2})(?:\s*([A-Za-z]+))?/);
        if (match) {
            return {
                buka: match[1],
                tutup: match[2],
                zona: match[3] || 'WIB',
            };
        }
        return { buka: '08:00', tutup: '17:00', zona: 'WIB' };
    };

    const initialJam = parseJam(dataRw.jam_pengambilan);
    const [jamBuka, setJamBuka] = useState(initialJam.buka);
    const [jamTutup, setJamTutup] = useState(initialJam.tutup);
    const [zonaWaktu, setZonaWaktu] = useState(initialJam.zona);

    const { data, setData, put, processing, errors } = useForm({
        nama: dataRw.nama,
        alamat: dataRw.alamat,
        latitude: dataRw.latitude,
        longitude: dataRw.longitude,
        kontak: dataRw.kontak || '',
        jam_pengambilan: dataRw.jam_pengambilan || '08:00 - 17:00 WIB',
        deskripsi: dataRw.deskripsi || '',
        nama_bank: dataRw.nama_bank || '',
        nomor_rekening: dataRw.nomor_rekening || '',
        atas_nama_rekening: dataRw.atas_nama_rekening || '',
    });

    const handleJamChange = (buka: string, tutup: string, zona: string) => {
        setJamBuka(buka);
        setJamTutup(tutup);
        setZonaWaktu(zona);
        setData('jam_pengambilan', `${buka} - ${tutup} ${zona}`);
    };

    const deteksiLokasi = () => {
        if (!navigator.geolocation) return;
        navigator.geolocation.getCurrentPosition((pos) => {
            const lat = Math.round(pos.coords.latitude * 10000000) / 10000000;
            const lng = Math.round(pos.coords.longitude * 10000000) / 10000000;
            setData((prev) => ({
                ...prev,
                latitude: lat,
                longitude: lng,
            }));
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('admin.rw_profile.update'));
    };

    return (
        <AdminLayout>
            <Head title={`Profil & Lokasi ${dataRw.nama} — Admin RW`} />

            <div className="max-w-4xl space-y-8">
                <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                        Informasi RW & Titik Pengambilan
                    </span>
                    <h1 className="text-3xl font-black text-[#17302B] mt-1">
                        Profil & Titik Lokasi {dataRw.nama}
                    </h1>
                    <p className="text-sm text-stone-600 mt-1">
                        Kelola data titik lokasi kolam bioflok dan informasi rekening bank RW Anda untuk menerima transfer pembayaran pembeli.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-1 sm:col-span-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                                Nama RW / Kelompok Kolam
                            </label>
                            <input
                                type="text"
                                value={data.nama}
                                onChange={(e) => setData('nama', e.target.value)}
                                className="w-full rounded-2xl border-stone-200 focus:border-[#2F6B4F] focus:ring-[#2F6B4F] text-sm"
                                required
                            />
                            {errors.nama && <p className="text-xs text-rose-600 font-semibold">{errors.nama}</p>}
                        </div>

                        <div className="space-y-1 sm:col-span-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                                Alamat Lengkap Kolam
                            </label>
                            <textarea
                                value={data.alamat}
                                onChange={(e) => setData('alamat', e.target.value)}
                                rows={2}
                                className="w-full rounded-2xl border-stone-200 focus:border-[#2F6B4F] focus:ring-[#2F6B4F] text-sm"
                                required
                            />
                            {errors.alamat && <p className="text-xs text-rose-600 font-semibold">{errors.alamat}</p>}
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                                Kontak Penanggung Jawab (HP/WA)
                            </label>
                            <input
                                type="text"
                                value={data.kontak}
                                onChange={(e) => setData('kontak', e.target.value)}
                                className="w-full rounded-2xl border-stone-200 focus:border-[#2F6B4F] focus:ring-[#2F6B4F] text-sm"
                                required
                            />
                            {errors.kontak && <p className="text-xs text-rose-600 font-semibold">{errors.kontak}</p>}
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                                Jam Operasional Pengambilan
                            </label>
                            <input
                                type="text"
                                value={data.jam_pengambilan}
                                onChange={(e) => setData('jam_pengambilan', e.target.value)}
                                placeholder="Misal: 08:00 - 17:00 WIB"
                                className="w-full rounded-2xl border-stone-200 focus:border-[#2F6B4F] focus:ring-[#2F6B4F] text-sm"
                                required
                            />
                            {errors.jam_pengambilan && (
                                <p className="text-xs text-rose-600 font-semibold">{errors.jam_pengambilan}</p>
                            )}
                        </div>
                    </div>

                    {/* Titik Koordinat Peta */}
                    <div className="space-y-3 pt-4 border-t border-stone-100">
                        <div className="flex items-center justify-between">
                            <label className="text-xs font-bold uppercase tracking-wider text-[#2F6B4F] flex items-center gap-1.5">
                                <MapPin className="w-4 h-4" />
                                <span>Pilih Titik Kolam di Peta Satelit</span>
                            </label>
                            <button
                                type="button"
                                onClick={deteksiLokasi}
                                className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full bg-[#8DBF6A]/20 text-[#2F6B4F] hover:bg-[#8DBF6A]/30 transition-colors"
                            >
                                <Navigation className="w-3.5 h-3.5" />
                                <span>Gunakan Lokasi Saat Ini</span>
                            </button>
                        </div>

                        <PetaLeaflet
                            center={[data.latitude, data.longitude]}
                            zoom={17}
                            allowPickLocation={true}
                            onPilihTitik={(lat, lng) => {
                                setData((prev) => ({ ...prev, latitude: lat, longitude: lng }));
                            }}
                            markers={[
                                {
                                    id: 'rw-titik',
                                    latitude: data.latitude,
                                    longitude: data.longitude,
                                    title: data.nama,
                                    badge: 'Titik Kolam RW',
                                    isUser: false,
                                },
                            ]}
                            className="h-80 sm:h-96 w-full rounded-2xl border border-stone-200"
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[11px] font-bold text-stone-500 uppercase">
                                    Latitude (-90 s/d 90)
                                </label>
                                <input
                                    type="number"
                                    step="0.0000001"
                                    value={data.latitude}
                                    onChange={(e) => setData('latitude', parseFloat(e.target.value) || 0)}
                                    className="w-full rounded-xl border-stone-200 text-xs font-mono font-bold"
                                    required
                                />
                                {errors.latitude && <p className="text-xs text-rose-600">{errors.latitude}</p>}
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-stone-500 uppercase">
                                    Longitude (-180 s/d 180)
                                </label>
                                <input
                                    type="number"
                                    step="0.0000001"
                                    value={data.longitude}
                                    onChange={(e) => setData('longitude', parseFloat(e.target.value) || 0)}
                                    className="w-full rounded-xl border-stone-200 text-xs font-mono font-bold"
                                    required
                                />
                                {errors.longitude && <p className="text-xs text-rose-600">{errors.longitude}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Rekening Bank Mandiri RW */}
                    <div className="space-y-4 pt-6 border-t border-stone-100">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h3 className="text-sm font-bold text-[#17302B] flex items-center gap-2">
                                    <CreditCard className="w-4 h-4 text-[#2F6B4F]" />
                                    <span>Informasi Rekening Bank RW (Untuk Transfer Pembeli)</span>
                                </h3>
                                <p className="text-xs text-stone-500 mt-0.5">
                                    Informasi rekening ini akan ditampilkan kepada pembeli saat checkout sehingga pembeli dapat mentransfer pembayaran langsung ke rekening RW Anda.
                                </p>
                            </div>
                            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                                Rekening RW
                            </span>
                        </div>

                        {/* Input Rekening Bank */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-stone-50 p-5 rounded-2xl border border-stone-200/70">
                            <div>
                                <label className="block text-[11px] font-bold text-stone-700 uppercase">
                                    Nama Bank
                                </label>
                                <input
                                    type="text"
                                    value={data.nama_bank}
                                    onChange={(e) => setData('nama_bank', e.target.value)}
                                    placeholder="Contoh: BCA, BRI, Bank Jateng, Mandiri"
                                    className="w-full mt-1 rounded-xl border-stone-200 text-xs font-semibold focus:border-[#2F6B4F] focus:ring-[#2F6B4F]"
                                />
                                {errors.nama_bank && <p className="text-xs text-rose-600 mt-1">{errors.nama_bank}</p>}
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-stone-700 uppercase">
                                    Nomor Rekening
                                </label>
                                <input
                                    type="text"
                                    value={data.nomor_rekening}
                                    onChange={(e) => setData('nomor_rekening', e.target.value)}
                                    placeholder="Nomor rekening bank"
                                    className="w-full mt-1 rounded-xl border-stone-200 text-xs font-mono font-semibold focus:border-[#2F6B4F] focus:ring-[#2F6B4F]"
                                />
                                {errors.nomor_rekening && <p className="text-xs text-rose-600 mt-1">{errors.nomor_rekening}</p>}
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-stone-700 uppercase">
                                    Atas Nama Rekening
                                </label>
                                <input
                                    type="text"
                                    value={data.atas_nama_rekening}
                                    onChange={(e) => setData('atas_nama_rekening', e.target.value)}
                                    placeholder="Nama pemilik rekening"
                                    className="w-full mt-1 rounded-xl border-stone-200 text-xs font-semibold focus:border-[#2F6B4F] focus:ring-[#2F6B4F]"
                                />
                                {errors.atas_nama_rekening && <p className="text-xs text-rose-600 mt-1">{errors.atas_nama_rekening}</p>}
                            </div>
                        </div>
                    </div>

                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-8 py-3.5 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white font-extrabold text-sm shadow-md transition-all active:scale-95 disabled:opacity-50"
                        >
                            {processing ? 'Menyimpan Perubahan...' : 'Simpan Perubahan Profil RW'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
