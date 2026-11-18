import { Link, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import { ShoppingBag, MapPin, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ambilKeranjang, CartItem } from '@/Utils/cart';

interface NavbarProps {
    onBukaKeranjang?: () => void;
}

export default function Navbar({ onBukaKeranjang }: NavbarProps) {
    const { auth } = usePage<PageProps>().props;
    const [jumlahItem, setJumlahItem] = useState(0);

    const updateJumlahItem = () => {
        const itemKeranjang = ambilKeranjang();
        const total = itemKeranjang.reduce((sum, item) => sum + item.qty, 0);
        setJumlahItem(total);
    };

    useEffect(() => {
        updateJumlahItem();
        window.addEventListener('cart-updated', updateJumlahItem);
        return () => window.removeEventListener('cart-updated', updateJumlahItem);
    }, []);

    return (
        <header className="sticky top-0 z-40 bg-[#F6F2EA]/90 backdrop-blur-md border-b border-[#17302B]/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-1 group">
                    <span className="font-extrabold text-2xl tracking-tight text-[#17302B]">
                        lelekita<span className="text-[#EE7358]">.</span>
                    </span>
                    <span className="hidden sm:inline-block text-xs font-semibold uppercase tracking-widest text-[#2F6B4F] ml-2 px-2 py-0.5 rounded-full bg-[#8DBF6A]/20">
                        Jaringan RW
                    </span>
                </Link>

                {/* Navigation Links */}
                <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#17302B]/80">
                    <a href="#cara-kerja" className="hover:text-[#2F6B4F] transition-colors">
                        Cara Kerja
                    </a>
                    <a href="#produk-segar" className="hover:text-[#2F6B4F] transition-colors">
                        Produk Segar
                    </a>
                    <a href="#jaringan-rw" className="hover:text-[#2F6B4F] transition-colors">
                        Jaringan RW
                    </a>
                </nav>

                {/* Right Actions */}
                <div className="flex items-center gap-3">
                    {/* Cart Button */}
                    <button
                        onClick={onBukaKeranjang}
                        className="relative p-2.5 rounded-full bg-white border border-[#17302B]/10 hover:border-[#2F6B4F] text-[#17302B] hover:text-[#2F6B4F] transition-all shadow-sm"
                        aria-label="Buka keranjang belanja"
                    >
                        <ShoppingBag className="w-5 h-5" />
                        {jumlahItem > 0 && (
                            <span className="absolute -top-1 -right-1 bg-[#EE7358] text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center animate-pulse">
                                {jumlahItem}
                            </span>
                        )}
                    </button>

                    {auth.user ? (
                        <div className="flex items-center gap-2">
                            {auth.user.role === 'admin' ? (
                                <Link
                                    href={route('admin.dashboard')}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#2F6B4F] text-white hover:bg-[#17302B] transition-colors"
                                >
                                    <LayoutDashboard className="w-4 h-4" />
                                    <span>Panel RW</span>
                                </Link>
                            ) : auth.user.role === 'superadmin' ? (
                                <Link
                                    href={route('superadmin.dashboard')}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#17302B] text-white hover:bg-[#2F6B4F] transition-colors"
                                >
                                    <LayoutDashboard className="w-4 h-4" />
                                    <span>Superadmin</span>
                                </Link>
                            ) : (
                                <Link
                                    href={route('user.orders.index')}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#2F6B4F] text-white hover:bg-[#17302B] transition-colors"
                                >
                                    <User className="w-4 h-4" />
                                    <span>Pesanan Saya</span>
                                </Link>
                            )}

                            <Link
                                href={route('logout')}
                                method="post"
                                as="button"
                                className="p-2 text-stone-500 hover:text-red-600 rounded-full hover:bg-stone-100 transition-colors"
                                title="Keluar"
                            >
                                <LogOut className="w-4 h-4" />
                            </Link>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Link
                                href={route('login')}
                                className="text-sm font-semibold text-[#17302B] hover:text-[#2F6B4F] px-3 py-2"
                            >
                                Masuk
                            </Link>
                            <a
                                href="#produk-segar"
                                className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white text-sm font-semibold tracking-wide transition-all shadow-md hover:shadow-lg transform active:scale-95"
                            >
                                Mulai Belanja
                            </a>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
