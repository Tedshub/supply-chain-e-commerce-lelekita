import { useEffect, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import Navbar from '@/Components/Navbar';
import Footer from '@/Components/Footer';
import FlashMessage from '@/Components/FlashMessage';
import PetaLeaflet from '@/Components/PetaLeaflet';
import { Product } from '@/types';
import { ambilKeranjang, ubahQtyKeranjang, kosongkanKeranjang, CartItem } from '@/Utils/cart';
import { MapPin, Navigation, ShoppingBag, ArrowRight, AlertTriangle, ShieldCheck } from 'lucide-react';

interface CheckoutProps {
    products: { data: Product[] };
    default_location: {
        latitude: number;
        longitude: number;
        alamat: string;
    };
}

export default function Checkout({ products, default_location }: CheckoutProps) {
    const [keranjang, setKeranjang] = useState<CartItem[]>([]);

    const { data, setData, post, processing, errors } = useForm({
        items: [] as Array<{ product_id: number; qty: number }>,
        latitude: default_location.latitude || -6.2088,
        longitude: default_location.longitude || 106.8456,
        alamat: default_location.alamat || '',
        catatan: '',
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

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('user.checkout.store'), {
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

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
                <div className="mb-8">
                    <span className="text-xs font-bold uppercase tracking-widest text-[#EE7358]">
                        Pemesanan Langsung
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-black text-[#17302B] mt-1">
                        Checkout & Alokasi RW
                    </h1>
                    <p className="text-sm text-stone-600 mt-1">
                        Sistem kami otomatis mencarikan stok lele dari RW terdekat dengan koordinat Anda.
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
                            href="/#produk-segar"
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
                                    Klik titik pada peta di bawah ini untuk menentukan titik koordinat Anda. Jarak ke setiap RW dihitung dari titik ini.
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

                                <div className="grid grid-cols-2 gap-4 text-xs font-mono text-stone-600 bg-stone-50 p-3 rounded-xl border border-stone-200">
                                    <div>Latitude: <span className="font-bold text-[#17302B]">{data.latitude}</span></div>
                                    <div>Longitude: <span className="font-bold text-[#17302B]">{data.longitude}</span></div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                                        Alamat Lengkap / Patokan Pengambilan
                                    </label>
                                    <textarea
                                        value={data.alamat}
                                        onChange={(e) => setData('alamat', e.target.value)}
                                        rows={3}
                                        placeholder="Contoh: Jl. Tebet Barat Dalam No. 12, dekat masjid Al-Hidayah..."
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
                                        placeholder="Contoh: Tolong pilihkan lele ukuran sedang..."
                                        className="w-full rounded-2xl border-stone-200 focus:border-[#2F6B4F] focus:ring-[#2F6B4F] text-sm"
                                    />
                                </div>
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
                                        <span>Alokasi RW:</span>
                                        <span className="font-bold text-[#2F6B4F]">RW Terdekat Otomatis</span>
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
                                        Jika stok di RW terdekat tidak mencukupi seluruh pesanan, sistem akan membagi ke RW terdekat berikutnya secara transparan.
                                    </span>
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full py-4 px-6 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-xl transition-all active:scale-95 disabled:opacity-50"
                                >
                                    <span>{processing ? 'Memproses Alokasi Stok...' : 'Konfirmasi & Lanjut Bayar'}</span>
                                    <ArrowRight className="w-5 h-5" />
                                </button>

                                <div className="flex items-center justify-center gap-2 text-xs text-stone-500 font-medium">
                                    <ShieldCheck className="w-4 h-4 text-[#2F6B4F]" />
                                    <span>Pembayaran Aman melalui Midtrans Snap</span>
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
