import { useEffect, useState } from 'react';
import { ambilKeranjang, ubahQtyKeranjang, CartItem } from '@/Utils/cart';
import { X, ShoppingBag, ArrowRight } from 'lucide-react';
import { Link, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';

interface CartDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
    const { auth } = usePage<PageProps>().props;
    const isLoggedIn = !!auth?.user;

    const [items, setItems] = useState<CartItem[]>([]);

    const muatKeranjang = () => {
        setItems(ambilKeranjang());
    };

    useEffect(() => {
        muatKeranjang();
        window.addEventListener('cart-updated', muatKeranjang);
        return () => window.removeEventListener('cart-updated', muatKeranjang);
    }, []);

    if (!isOpen) return null;

    const totalHarga = items.reduce((sum, item) => sum + item.harga * item.qty, 0);
    const totalKg = items.reduce((sum, item) => sum + item.kg_per_unit * item.qty, 0);

    return (
        <div className="fixed inset-0 bottom-16 md:bottom-0 z-50 overflow-hidden">
            {/* Backdrop (tidak menutupi tab button di mobile karena batas bawah bottom-16) */}
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
                onClick={onClose}
            />

            <div className="fixed inset-x-0 bottom-16 top-auto md:top-0 md:inset-y-0 md:right-0 md:left-auto max-w-full flex md:pl-10 pointer-events-none">
                <div className="w-full md:w-screen md:max-w-md bg-[#F6F2EA] shadow-2xl flex flex-col rounded-t-3xl md:rounded-none max-h-[82vh] md:max-h-full border-t border-[#17302B]/10 md:border-t-0 pointer-events-auto">
                    {/* Header */}
                    <div className="px-6 py-4 md:py-5 bg-white border-b border-[#17302B]/10 flex items-center justify-between rounded-t-3xl md:rounded-none shrink-0">
                        <div className="flex items-center gap-2">
                            <ShoppingBag className="w-5 h-5 text-[#2F6B4F]" />
                            <h2 className="text-lg font-bold text-[#17302B]">Keranjang Lele Segar</h2>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
                            aria-label="Tutup keranjang"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 sm:space-y-4">
                        {items.length === 0 ? (
                            <div className="text-center py-12 md:py-16">
                                <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                                <p className="text-stone-600 font-medium">Keranjang belanja Anda masih kosong</p>
                                <p className="text-xs text-stone-400 mt-1">
                                    Pilih lele panen segar hari ini dari katalog kolam RW kami.
                                </p>
                            </div>
                        ) : (
                            items.map((item, index) => (
                                <div
                                    key={`${item.product_id}-${item.rw_id || index}`}
                                    className="bg-white p-3.5 sm:p-4 rounded-2xl border border-stone-200/80 shadow-xs flex items-center justify-between gap-4"
                                >
                                    <div className="flex-1">
                                        {item.rw_nama && (
                                            <div className="mb-1">
                                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#2F6B4F]/10 text-[#2F6B4F]">
                                                    Penyedia: {item.rw_nama}
                                                </span>
                                            </div>
                                        )}
                                        <h3 className="font-bold text-sm text-[#17302B]">{item.nama}</h3>
                                        <p className="text-xs text-[#2F6B4F] font-semibold mt-0.5">
                                            {item.harga_format} / {item.satuan}
                                        </p>
                                        <p className="text-xs text-stone-500 mt-1">
                                            Total: {roundNumber(item.kg_per_unit * item.qty)} kg
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => ubahQtyKeranjang(item.product_id, item.qty - 1, item.rw_id)}
                                            className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center font-bold text-stone-700 text-sm transition-colors cursor-pointer"
                                        >
                                            -
                                        </button>
                                        <span className="w-6 text-center font-bold text-sm text-[#17302B]">
                                            {item.qty}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => ubahQtyKeranjang(item.product_id, item.qty + 1, item.rw_id)}
                                            className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center font-bold text-stone-700 text-sm transition-colors cursor-pointer"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Footer */}
                    {items.length > 0 && (
                        <div className="p-4 sm:p-6 bg-white border-t border-[#17302B]/10 space-y-3 sm:space-y-4 shrink-0">
                            <div className="flex justify-between items-center text-xs sm:text-sm">
                                <span className="text-stone-600">Total Berat:</span>
                                <span className="font-bold text-[#17302B]">{roundNumber(totalKg)} kg</span>
                            </div>
                            <div className="flex justify-between items-center text-sm sm:text-base">
                                <span className="font-bold text-[#17302B]">Total Pembayaran:</span>
                                <span className="font-extrabold text-lg sm:text-xl text-[#2F6B4F]">
                                    Rp {totalHarga.toLocaleString('id-ID')}
                                </span>
                            </div>

                            {!isLoggedIn && (
                                <p className="text-[11px] text-amber-800 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200 text-center font-medium">
                                    Silakan masuk akun terlebih dahulu untuk melanjutkan checkout.
                                </p>
                            )}

                            <Link
                                href={isLoggedIn ? route('user.checkout') : route('login')}
                                onClick={onClose}
                                className="w-full py-3 sm:py-3.5 px-4 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white font-bold flex items-center justify-center gap-2 shadow-lg transition-all text-xs sm:text-sm active:scale-95 text-center"
                            >
                                <span>{isLoggedIn ? 'Lanjut ke Checkout' : 'Masuk untuk Checkout'}</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function roundNumber(num: number): number {
    return Math.round(num * 10) / 10;
}
