import { useEffect, useState } from 'react';
import { ambilKeranjang, ubahQtyKeranjang, kosongkanKeranjang, CartItem } from '@/Utils/cart';
import { X, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { Link } from '@inertiajs/react';

interface CartDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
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
        <div className="fixed inset-0 z-50 overflow-hidden">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
                <div className="w-screen max-w-md bg-[#F6F2EA] shadow-2xl flex flex-col">
                    {/* Header */}
                    <div className="px-6 py-5 bg-white border-b border-[#17302B]/10 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <ShoppingBag className="w-5 h-5 text-[#2F6B4F]" />
                            <h2 className="text-lg font-bold text-[#17302B]">Keranjang Lele Segar</h2>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-1 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                        {items.length === 0 ? (
                            <div className="text-center py-16">
                                <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                                <p className="text-stone-600 font-medium">Keranjang belanja Anda masih kosong</p>
                                <p className="text-xs text-stone-400 mt-1">
                                    Pilih lele panen segar hari ini dari katalog kami.
                                </p>
                            </div>
                        ) : (
                            items.map((item) => (
                                <div
                                    key={item.product_id}
                                    className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-sm flex items-center justify-between gap-4"
                                >
                                    <div className="flex-1">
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
                                            onClick={() => ubahQtyKeranjang(item.product_id, item.qty - 1)}
                                            className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center font-bold text-stone-700 text-sm transition-colors"
                                        >
                                            -
                                        </button>
                                        <span className="w-6 text-center font-bold text-sm text-[#17302B]">
                                            {item.qty}
                                        </span>
                                        <button
                                            onClick={() => ubahQtyKeranjang(item.product_id, item.qty + 1)}
                                            className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center font-bold text-stone-700 text-sm transition-colors"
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
                        <div className="p-6 bg-white border-t border-[#17302B]/10 space-y-4">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-stone-600">Total Berat:</span>
                                <span className="font-bold text-[#17302B]">{roundNumber(totalKg)} kg</span>
                            </div>
                            <div className="flex justify-between items-center text-base">
                                <span className="font-bold text-[#17302B]">Total Pembayaran:</span>
                                <span className="font-extrabold text-xl text-[#2F6B4F]">
                                    Rp {totalHarga.toLocaleString('id-ID')}
                                </span>
                            </div>

                            <Link
                                href={route('user.checkout')}
                                onClick={onClose}
                                className="w-full py-3.5 px-4 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white font-bold flex items-center justify-center gap-2 shadow-lg transition-all"
                            >
                                <span>Lanjut ke Checkout</span>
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
