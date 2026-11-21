import { useEffect, useState, useMemo } from 'react';
import { Head, useForm } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';
import Footer from '@/Components/Footer';
import FlashMessage from '@/Components/FlashMessage';
import PetaLeaflet from '@/Components/PetaLeaflet';
import { Product, Rw } from '@/types';
import { ambilKeranjang, ubahQtyKeranjang, kosongkanKeranjang, CartItem } from '@/Utils/cart';
import {
    MapPin,
    Navigation,
    ShoppingBag,
    ArrowRight,
    AlertTriangle,
    ShieldCheck,
    CreditCard,
    Banknote,
    Upload,
    FileText,
    Check,
    Copy,
    Building2,
    X,
} from 'lucide-react';

interface CheckoutProps {
    products: { data: Product[] };
    rws?: { data: Rw[] };
    default_location: {
        latitude: number;
        longitude: number;
        alamat: string;
    };
}

export default function Checkout({ products, rws, default_location }: CheckoutProps) {
    const [keranjang, setKeranjang] = useState<CartItem[]>([]);
    const [copiedRekening, setCopiedRekening] = useState(false);
    const [previewBukti, setPreviewBukti] = useState<string | null>(null);

    const daftarRw = rws?.data || [];

    const { data, setData, post, processing, errors } = useForm({
        items: [] as Array<{ product_id: number; qty: number }>,
        latitude: default_location.latitude || -6.2088,
        longitude: default_location.longitude || 106.8456,
        alamat: default_location.alamat || '',
        catatan: '',
        metode_pembayaran: 'TRANSFER' as 'TRANSFER' | 'COD',
        bukti_transfer: null as File | null,
    });

    useEffect(() => {
        const itemTersimpan = ambilKeranjang();
        setKeranjang(itemTersimpan);
        setData(
            'items',
            itemTersimpan.map((item) => ({
                product_id: item.product_id,
                qty: item.qty,
            }))
        );
    }, []);

    // Hitung RW terdekat berdasarkan koordinat pembeli
    const rwTerdekat = useMemo(() => {
        if (!daftarRw.length) return null;
        let minDistance = Infinity;
        let nearest: Rw = daftarRw[0];

        for (const rw of daftarRw) {
            const dLat = (rw.latitude - data.latitude) * (Math.PI / 180);
            const dLon = (rw.longitude - data.longitude) * (Math.PI / 180);
            const a =
                Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(data.latitude * (Math.PI / 180)) *
                    Math.cos(rw.latitude * (Math.PI / 180)) *
                    Math.sin(dLon / 2) *
                    Math.sin(dLon / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            const dist = 6371 * c; // km
            if (dist < minDistance) {
                minDistance = dist;
                nearest = rw;
            }
        }
        return {
            rw: nearest,
            jarakKm: Math.round(minDistance * 10) / 10,
        };
    }, [daftarRw, data.latitude, data.longitude]);

    const updateQty = (productId: number, qty: number) => {
        ubahQtyKeranjang(productId, qty);
        const itemBaru = ambilKeranjang();
        setKeranjang(itemBaru);
        setData(
            'items',
            itemBaru.map((item) => ({
                product_id: item.product_id,
                qty: item.qty,
            }))
        );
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
                alamat: prev.alamat || 'Lokasi Terdeteksi GPS',
            }));
        });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData('bukti_transfer', file);
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setPreviewBukti(reader.result as string);
                };
                reader.readAsDataURL(file);
            } else {
                setPreviewBukti(null);
            }
        }
    };

    const hapusBukti = () => {
        setData('bukti_transfer', null);
        setPreviewBukti(null);
    };

    const copyRekening = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopiedRekening(true);
        setTimeout(() => setCopiedRekening(false), 2000);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('user.checkout.store'), {
            forceFormData: true,
            onSuccess: () => {
                kosongkanKeranjang();
            },
        });
    };

    const totalHarga = keranjang.reduce((sum, item) => sum + item.harga * item.qty, 0);
    const totalKg = keranjang.reduce((sum, item) => sum + item.kg_per_unit * item.qty, 0);

    return (
        <div className="min-h-screen bg-[#F6F2EA] text-[#17302B] font-sans">
            <Head title="Checkout Pesanan — LeleKita" />

            <FlashMessage />
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 pb-24 md:pb-16">
                <div className="mb-8">
                    <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                        Pemesanan Langsung
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-black text-[#17302B] mt-1">
                        Checkout & Pembayaran
                    </h1>
                    <p className="text-sm text-stone-600 mt-1">
                        Pilih metode transfer bank ke rekening RW atau bayar di tempat (COD) saat pengambilan.
                    </p>
                </div>

                {keranjang.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center border border-[#17302B]/10 max-w-lg mx-auto shadow-sm">
                        <ShoppingBag className="w-16 h-16 text-stone-300 mx-auto mb-4" />
                        <h2 className="text-xl font-bold text-[#17302B]">Keranjang Belanja Kosong</h2>
                        <p className="text-sm text-stone-500 mt-2 mb-6">
                            Anda belum memilih produk lele segar dari katalog kami.
                        </p>
                        <a
                            href="/#kolam-rw"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white font-bold text-sm shadow-md transition-all"
                        >
                            <span>Pilih Lele Segar</span>
                            <ArrowRight className="w-4 h-4" />
                        </a>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {/* Kolom Kiri: Titik Lokasi & Alamat */}
                        <div className="lg:col-span-7 space-y-6">
                            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-5">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 font-bold text-lg text-[#17302B]">
                                        <MapPin className="w-5 h-5 text-[#2F6B4F]" />
                                        <span>Titik Lokasi Pengambilan</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={deteksiLokasi}
                                        className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-[#8DBF6A]/20 text-[#2F6B4F] hover:bg-[#8DBF6A]/40 transition-colors"
                                    >
                                        <Navigation className="w-3.5 h-3.5" />
                                        <span>Gunakan GPS Saya</span>
                                    </button>
                                </div>

                                <p className="text-xs text-stone-500">
                                    Klik titik pada peta di bawah ini untuk menentukan titik koordinat Anda. Sistem akan mengalokasikan stok dari RW terdekat.
                                </p>

                                <PetaLeaflet
                                    center={[data.latitude, data.longitude]}
                                    allowPickLocation={true}
                                    onPilihTitik={(lat, lng) => {
                                        setData((prev) => ({ ...prev, latitude: lat, longitude: lng }));
                                    }}
                                    markers={[
                                        {
                                            id: 'pembeli-titik',
                                            latitude: data.latitude,
                                            longitude: data.longitude,
                                            title: 'Posisi Pengambilan Anda',
                                            badge: 'Titik Anda',
                                            isUser: true,
                                        },
                                    ]}
                                    className="h-64 sm:h-72 w-full rounded-2xl border border-stone-200"
                                />

                                <div className="space-y-1">
                                    <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                                        Alamat Lengkap / Patokan Pengambilan
                                    </label>
                                    <textarea
                                        value={data.alamat}
                                        onChange={(e) => setData('alamat', e.target.value)}
                                        rows={3}
                                        placeholder="Contoh: Jl. Kembangarum No. 10, depan warung..."
                                        className="w-full rounded-2xl border-stone-200 focus:border-[#2F6B4F] focus:ring-[#2F6B4F] text-sm"
                                        required
                                    />
                                    {errors.alamat && (
                                        <p className="text-xs font-semibold text-rose-600">{errors.alamat}</p>
                                    )}
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                                        Catatan Khusus (Opsional)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.catatan}
                                        onChange={(e) => setData('catatan', e.target.value)}
                                        placeholder="Contoh: Tolong siapkan sebelum jam 11 siang..."
                                        className="w-full rounded-2xl border-stone-200 focus:border-[#2F6B4F] focus:ring-[#2F6B4F] text-sm"
                                    />
                                </div>
                            </div>

                            {/* Pilihan Metode Pembayaran */}
                            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-6">
                                <div>
                                    <h2 className="font-bold text-lg text-[#17302B] flex items-center gap-2">
                                        <CreditCard className="w-5 h-5 text-[#2F6B4F]" />
                                        <span>Metode Pembayaran</span>
                                    </h2>
                                    <p className="text-xs text-stone-500 mt-0.5">
                                        Pilih cara pembayaran yang paling nyaman untuk Anda.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Transfer Bank */}
                                    <label
                                        className={`flex flex-col p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                                            data.metode_pembayaran === 'TRANSFER'
                                                ? 'border-[#2F6B4F] bg-[#8DBF6A]/10 shadow-xs'
                                                : 'border-stone-200 hover:border-stone-300 bg-white'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2 font-bold text-sm text-[#17302B]">
                                                <CreditCard className="w-4 h-4 text-[#2F6B4F]" />
                                                <span>Transfer Bank Manual</span>
                                            </div>
                                            <input
                                                type="radio"
                                                name="metode_pembayaran"
                                                value="TRANSFER"
                                                checked={data.metode_pembayaran === 'TRANSFER'}
                                                onChange={() => setData('metode_pembayaran', 'TRANSFER')}
                                                className="text-[#2F6B4F] focus:ring-[#2F6B4F]"
                                            />
                                        </div>
                                        <span className="text-xs text-stone-600">
                                            Transfer ke rekening bank RW terdekat dan kirim bukti transfer.
                                        </span>
                                    </label>

                                    {/* Bayar di Tempat (COD) */}
                                    <label
                                        className={`flex flex-col p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                                            data.metode_pembayaran === 'COD'
                                                ? 'border-[#2F6B4F] bg-[#8DBF6A]/10 shadow-xs'
                                                : 'border-stone-200 hover:border-stone-300 bg-white'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2 font-bold text-sm text-[#17302B]">
                                                <Banknote className="w-4 h-4 text-[#2F6B4F]" />
                                                <span>Bayar di Tempat (COD)</span>
                                            </div>
                                            <input
                                                type="radio"
                                                name="metode_pembayaran"
                                                value="COD"
                                                checked={data.metode_pembayaran === 'COD'}
                                                onChange={() => setData('metode_pembayaran', 'COD')}
                                                className="text-[#2F6B4F] focus:ring-[#2F6B4F]"
                                            />
                                        </div>
                                        <span className="text-xs text-stone-600">
                                            Bayar tunai kepada Admin RW saat mengambil lele di kolam.
                                        </span>
                                    </label>
                                </div>
                                {errors.metode_pembayaran && (
                                    <p className="text-xs text-rose-600 font-semibold">{errors.metode_pembayaran}</p>
                                )}

                                {/* Rincian jika TRANSFER dipilih */}
                                {data.metode_pembayaran === 'TRANSFER' && (
                                    <div className="p-5 rounded-2xl bg-[#F6F2EA] border border-[#17302B]/10 space-y-4">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <span className="text-[11px] font-bold text-[#EE7358] uppercase tracking-wider">
                                                    Rekening Tujuan Transfer RW
                                                </span>
                                                <h3 className="text-sm font-extrabold text-[#17302B] mt-0.5">
                                                    {rwTerdekat?.rw.nama || 'RW Terdekat'}
                                                    {rwTerdekat && (
                                                        <span className="text-xs font-normal text-stone-500 ml-2">
                                                            (± {rwTerdekat.jarakKm} km)
                                                        </span>
                                                    )}
                                                </h3>
                                            </div>
                                            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                                                Transfer Rekening
                                            </span>
                                        </div>

                                        <div className="bg-white p-4 rounded-xl border border-stone-200/80 space-y-2 text-xs">
                                            <div className="flex justify-between items-center">
                                                <span className="text-stone-500">Bank:</span>
                                                <span className="font-extrabold text-[#17302B]">
                                                    {rwTerdekat?.rw.nama_bank || 'Bank Jateng / BCA'}
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-stone-500">No. Rekening:</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono font-black text-sm text-[#2F6B4F]">
                                                        {rwTerdekat?.rw.nomor_rekening || '123-456-7890'}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            copyRekening(
                                                                rwTerdekat?.rw.nomor_rekening || '123-456-7890'
                                                            )
                                                        }
                                                        className="p-1 rounded-lg hover:bg-stone-100 text-stone-500 hover:text-stone-800 transition-colors"
                                                        title="Salin Nomor Rekening"
                                                    >
                                                        {copiedRekening ? (
                                                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                                                        ) : (
                                                            <Copy className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-stone-500">Atas Nama:</span>
                                                <span className="font-bold text-stone-800">
                                                    {rwTerdekat?.rw.atas_nama_rekening || 'Kelompok Kolam RW'}
                                                </span>
                                            </div>
                                            <div className="pt-2 border-t border-stone-100 flex justify-between items-center font-bold text-stone-700">
                                                <span>Nominal Transfer:</span>
                                                <span className="text-[#EE7358] font-extrabold text-sm">
                                                    Rp {totalHarga.toLocaleString('id-ID')}
                                                </span>
                                            </div>
                                        </div>

                                        {/* File Upload Bukti Transfer */}
                                        <div className="space-y-2">
                                            <label className="block text-xs font-bold text-[#17302B] uppercase tracking-wider">
                                                Unggah Bukti Transfer (JPG, PNG, atau PDF max 2 MB)
                                            </label>

                                            {!data.bukti_transfer ? (
                                                <div className="border-2 border-dashed border-stone-300 hover:border-[#2F6B4F] rounded-2xl p-4 text-center cursor-pointer transition-colors bg-white">
                                                    <input
                                                        type="file"
                                                        id="bukti-upload"
                                                        accept=".jpg,.jpeg,.png,.pdf"
                                                        onChange={handleFileChange}
                                                        className="hidden"
                                                    />
                                                    <label htmlFor="bukti-upload" className="cursor-pointer block">
                                                        <Upload className="w-6 h-6 text-stone-400 mx-auto mb-1.5" />
                                                        <div className="text-xs font-bold text-[#2F6B4F]">
                                                            Pilih File Bukti Pembayaran
                                                        </div>
                                                        <div className="text-[11px] text-stone-500 mt-0.5">
                                                            Maksimal file 2 MB (Bisa juga diunggah setelah checkout)
                                                        </div>
                                                    </label>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-stone-200 text-xs">
                                                    <div className="flex items-center gap-2.5 truncate">
                                                        <FileText className="w-5 h-5 text-[#2F6B4F] shrink-0" />
                                                        <div className="truncate">
                                                            <div className="font-bold text-[#17302B] truncate">
                                                                {data.bukti_transfer.name}
                                                            </div>
                                                            <div className="text-[10px] text-stone-500">
                                                                {Math.round(data.bukti_transfer.size / 1024)} KB
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={hapusBukti}
                                                        className="p-1 rounded-full text-stone-400 hover:text-rose-600 transition-colors"
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            )}

                                            {previewBukti && (
                                                <div className="mt-2">
                                                    <img
                                                        src={previewBukti}
                                                        alt="Pratinjau Bukti"
                                                        className="max-h-48 rounded-xl border border-stone-200 object-contain mx-auto"
                                                    />
                                                </div>
                                            )}

                                            {errors.bukti_transfer && (
                                                <p className="text-xs text-rose-600 font-semibold">{errors.bukti_transfer}</p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Rincian jika COD dipilih */}
                                {data.metode_pembayaran === 'COD' && (
                                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-1.5 leading-relaxed">
                                        <div className="font-bold flex items-center gap-1.5 text-emerald-800">
                                            <Banknote className="w-4 h-4" />
                                            <span>Pembayaran Tunai di Lokasi (COD)</span>
                                        </div>
                                        <p>
                                            Anda tidak perlu mentransfer atau mengunggah bukti pembayaran sekarang. Silakan siapkan uang pas sebesar <b>Rp {totalHarga.toLocaleString('id-ID')}</b> saat mengambil lele di kolam RW.
                                        </p>
                                        <p className="text-[11px] text-emerald-700 italic">
                                            *Admin RW akan langsung mengonfirmasi pembayaran Anda begitu lele diserahkan.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Kolom Kanan: Rincian Belanja & Konfirmasi */}
                        <div className="lg:col-span-5 space-y-6">
                            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm space-y-5">
                                <h2 className="font-bold text-lg text-[#17302B] flex items-center gap-2">
                                    <ShoppingBag className="w-5 h-5 text-[#2F6B4F]" />
                                    <span>Rincian Pesanan</span>
                                </h2>

                                <div className="divide-y divide-stone-100">
                                    {keranjang.map((item) => (
                                        <div key={item.product_id} className="py-3 flex items-center justify-between gap-4">
                                            <div className="flex-1">
                                                <div className="font-bold text-sm text-[#17302B]">{item.nama}</div>
                                                <div className="text-xs text-stone-500 mt-0.5">
                                                    {item.harga_format} × {item.qty} ({Math.round(item.kg_per_unit * item.qty * 10) / 10} kg)
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => updateQty(item.product_id, item.qty - 1)}
                                                    className="w-6 h-6 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center font-bold text-xs"
                                                >
                                                    -
                                                </button>
                                                <span className="font-bold text-xs w-4 text-center">{item.qty}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => updateQty(item.product_id, item.qty + 1)}
                                                    className="w-6 h-6 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center font-bold text-xs"
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="p-4 rounded-2xl bg-[#F6F2EA] space-y-2 text-xs">
                                    <div className="flex justify-between text-stone-600">
                                        <span>Total Bobot Lele:</span>
                                        <span className="font-bold text-[#17302B]">{Math.round(totalKg * 10) / 10} kg</span>
                                    </div>
                                    <div className="flex justify-between text-stone-600">
                                        <span>Metode Bayar:</span>
                                        <span className="font-bold text-[#2F6B4F]">
                                            {data.metode_pembayaran === 'TRANSFER' ? 'Transfer Bank RW' : 'COD (Bayar di Tempat)'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-stone-600">
                                        <span>Alokasi RW Terdekat:</span>
                                        <span className="font-bold text-[#17302B]">
                                            {rwTerdekat?.rw.nama || 'Otomatis'}
                                        </span>
                                    </div>
                                    <div className="pt-2 border-t border-[#17302B]/10 flex justify-between items-center text-sm font-bold">
                                        <span className="text-[#17302B]">Total Tagihan:</span>
                                        <span className="text-xl font-extrabold text-[#2F6B4F]">
                                            Rp {totalHarga.toLocaleString('id-ID')}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
                                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                    <span>
                                        Pesanan akan disiapkan oleh kelompok kolam RW setelah pesanan dikonfirmasi oleh Admin RW.
                                    </span>
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full py-4 px-6 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-xl transition-all active:scale-95 disabled:opacity-50"
                                >
                                    <span>{processing ? 'Memproses Pesanan...' : 'Buat Pesanan Sekarang'}</span>
                                    <ArrowRight className="w-5 h-5" />
                                </button>

                                <div className="flex items-center justify-center gap-2 text-xs text-stone-500 font-medium">
                                    <ShieldCheck className="w-4 h-4 text-[#2F6B4F]" />
                                    <span>Konfirmasi Pembayaran Terverifikasi Manual oleh Admin RW</span>
                                </div>
                            </div>
                        </div>
                    </form>
                )}
            </main>

            <Footer />
        </div>
    );
}
