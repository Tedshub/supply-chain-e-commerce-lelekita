import { Link, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import {
    ShoppingBag,
    User,
    LogOut,
    LayoutDashboard,
    Home,
    Fish,
    MapPin,
    Package,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ambilKeranjang, CartItem } from '@/Utils/cart';

interface NavbarProps {
    onBukaKeranjang?: () => void;
    onTutupKeranjang?: () => void;
}

export default function Navbar({ onBukaKeranjang, onTutupKeranjang }: NavbarProps) {
    const { auth } = usePage<PageProps>().props;
    const [jumlahItem, setJumlahItem] = useState(0);
    const [currentPath, setCurrentPath] = useState('');
    const [menuProfilBuka, setMenuProfilBuka] = useState(false);

    const isAdminOrSuperadmin = Boolean(
        auth.user && (auth.user.role === 'admin' || auth.user.role === 'superadmin')
    );

    const updateJumlahItem = () => {
        const itemKeranjang = ambilKeranjang();
        const total = itemKeranjang.reduce((sum: number, item: CartItem) => sum + item.qty, 0);
        setJumlahItem(total);
    };

    useEffect(() => {
        updateJumlahItem();
        setCurrentPath(window.location.pathname);
        window.addEventListener('cart-updated', updateJumlahItem);
        return () => window.removeEventListener('cart-updated', updateJumlahItem);
    }, []);

    const isBeranda = currentPath === '/' || currentPath === '';
    const isPesanan = currentPath.startsWith('/pesanan');
    const isKeranjang = currentPath === '/checkout';

    const handleMulaiBelanja = (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (window.location.pathname === '/' || window.location.pathname === '') {
            const elem = document.getElementById('kolam-rw');
            if (elem) {
                e.preventDefault();
                elem.scrollIntoView({ behavior: 'smooth' });
            }
        }
    };

    return (
        <>
            {/* Top Navigation Bar */}
            <header className="sticky top-0 z-40 bg-[#F6F2EA]/95 backdrop-blur-md border-b border-[#17302B]/10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-1 group shrink-0">
                        <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-[#17302B]">
                            lelekita<span className="text-[#EE7358]">.</span>
                        </span>
                    </Link>

                    {/* Navigation Links (Desktop) */}
                    <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#17302B]/80">
                        <a href="/#cara-kerja" className="hover:text-[#2F6B4F] transition-colors">
                            Cara Kerja
                        </a>
                        <a href="/#kolam-rw" onClick={handleMulaiBelanja} className="hover:text-[#2F6B4F] transition-colors">
                            Katalog
                        </a>
                        <a href="/#jaringan-rw" className="hover:text-[#2F6B4F] transition-colors">
                            Jaringan RW
                        </a>
                    </nav>

                    {/* Right Actions (Desktop & Mobile) */}
                    <div className="flex items-center gap-2 sm:gap-3">
                        {/* Cart Button (Hanya tampil untuk pembeli / tamu di desktop) */}
                        {!isAdminOrSuperadmin && (
                            <button
                                onClick={onBukaKeranjang}
                                className="hidden md:flex relative p-2.5 rounded-full bg-white border border-[#17302B]/10 hover:border-[#2F6B4F] text-[#17302B] hover:text-[#2F6B4F] transition-all shadow-sm items-center justify-center cursor-pointer"
                                aria-label="Buka keranjang belanja"
                            >
                                <ShoppingBag className="w-5 h-5" />
                                {jumlahItem > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-[#EE7358] text-white font-bold w-5 h-5 rounded-full flex items-center justify-center animate-pulse text-xs">
                                        {jumlahItem}
                                    </span>
                                )}
                            </button>
                        )}

                        {/* User Info & Actions */}
                        {auth.user ? (
                            <div className="flex items-center gap-2">
                                {/* Mulai Belanja Button (Hanya untuk pembeli) */}
                                {!isAdminOrSuperadmin && (
                                    <a
                                        href="/#kolam-rw"
                                        onClick={handleMulaiBelanja}
                                        className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white text-xs font-semibold tracking-wide transition-all shadow-sm"
                                    >
                                        Mulai Belanja
                                    </a>
                                )}

                                {/* Desktop Role Badge / Button */}
                                {auth.user.role === 'admin' ? (
                                    <Link
                                        href={route('admin.dashboard')}
                                        className="hidden sm:inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full text-xs font-semibold bg-[#2F6B4F] text-white hover:bg-[#17302B] transition-colors"
                                    >
                                        <LayoutDashboard className="w-3.5 h-3.5" />
                                        <span>Panel RW</span>
                                    </Link>
                                ) : auth.user.role === 'superadmin' ? (
                                    <Link
                                        href={route('superadmin.dashboard')}
                                        className="hidden sm:inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full text-xs font-semibold bg-[#17302B] text-white hover:bg-[#2F6B4F] transition-colors"
                                    >
                                        <LayoutDashboard className="w-3.5 h-3.5" />
                                        <span>Superadmin</span>
                                    </Link>
                                ) : (
                                    <Link
                                        href={route('user.orders.index')}
                                        className="hidden sm:inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full text-xs font-semibold bg-[#2F6B4F] text-white hover:bg-[#17302B] transition-colors"
                                    >
                                        <Package className="w-3.5 h-3.5" />
                                        <span>Pesanan Saya</span>
                                    </Link>
                                )}

                                {/* User Name (Selalu tampil di navigasi) */}
                                <div className="text-right flex flex-col justify-center max-w-[120px] sm:max-w-[160px]">
                                    <span className="text-xs font-bold text-[#17302B] truncate leading-tight">
                                        {auth.user.name}
                                    </span>
                                    <span className="text-[10px] text-stone-500 capitalize truncate hidden sm:block">
                                        {auth.user.role === 'admin'
                                            ? auth.user.rw?.nama || 'Admin RW'
                                            : auth.user.role === 'superadmin'
                                              ? 'Superadmin'
                                              : 'Pembeli'}
                                    </span>
                                </div>

                                {/* User Profile Dropdown Button */}
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() => setMenuProfilBuka(!menuProfilBuka)}
                                        className={`p-2 rounded-full border transition-all flex items-center justify-center ${
                                            menuProfilBuka
                                                ? 'bg-[#2F6B4F] text-white border-[#2F6B4F] shadow-sm'
                                                : 'bg-white border-[#17302B]/10 hover:border-[#2F6B4F] text-[#17302B] hover:text-[#2F6B4F] shadow-xs'
                                        }`}
                                        title="Menu Akun"
                                        aria-label="Menu Akun"
                                    >
                                        <User className="w-4 h-4" />
                                    </button>

                                    {menuProfilBuka && (
                                        <>
                                            {/* Backdrop */}
                                            <div
                                                className="fixed inset-0 z-40"
                                                onClick={() => setMenuProfilBuka(false)}
                                            />

                                            {/* Dropdown Card */}
                                            <div className="absolute right-0 top-full mt-2 w-60 rounded-3xl bg-[#F6F2EA] border border-[#17302B]/15 shadow-2xl p-2.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                                                {/* User Info Header */}
                                                <div className="p-3 bg-white rounded-2xl border border-[#17302B]/5 mb-1.5 shadow-xs">
                                                    <div className="font-extrabold text-xs text-[#17302B] truncate">
                                                        {auth.user.name}
                                                    </div>
                                                    <div className="text-[11px] text-stone-500 truncate mt-0.5">
                                                        {auth.user.email}
                                                    </div>
                                                    <div className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#8DBF6A]/20 text-[#2F6B4F]">
                                                        {auth.user.role === 'admin'
                                                            ? auth.user.rw?.nama || 'Admin RW'
                                                            : auth.user.role === 'superadmin'
                                                              ? 'Superadmin'
                                                              : 'Pembeli'}
                                                    </div>
                                                </div>

                                                <div className="space-y-1">
                                                    <Link
                                                        href={route('profile.edit')}
                                                        onClick={() => setMenuProfilBuka(false)}
                                                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-[#17302B] hover:text-[#2F6B4F] hover:bg-white rounded-xl transition-all"
                                                    >
                                                        <User className="w-4 h-4 text-[#2F6B4F]" />
                                                        <span>Edit Profil</span>
                                                    </Link>

                                                    {auth.user.role === 'user' && (
                                                        <Link
                                                            href={route('user.orders.index')}
                                                            onClick={() => setMenuProfilBuka(false)}
                                                            className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-[#17302B] hover:text-[#2F6B4F] hover:bg-white rounded-xl transition-all"
                                                        >
                                                            <Package className="w-4 h-4 text-[#2F6B4F]" />
                                                            <span>Pesanan Saya</span>
                                                        </Link>
                                                    )}

                                                    {auth.user.role === 'admin' && (
                                                        <Link
                                                            href={route('admin.dashboard')}
                                                            onClick={() => setMenuProfilBuka(false)}
                                                            className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-[#17302B] hover:text-[#2F6B4F] hover:bg-white rounded-xl transition-all"
                                                        >
                                                            <LayoutDashboard className="w-4 h-4 text-[#2F6B4F]" />
                                                            <span>Panel Admin RW</span>
                                                        </Link>
                                                    )}

                                                    {auth.user.role === 'superadmin' && (
                                                        <Link
                                                            href={route('superadmin.dashboard')}
                                                            onClick={() => setMenuProfilBuka(false)}
                                                            className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-[#17302B] hover:text-[#EE7358] hover:bg-white rounded-xl transition-all"
                                                        >
                                                            <LayoutDashboard className="w-4 h-4 text-[#EE7358]" />
                                                            <span>Panel Superadmin</span>
                                                        </Link>
                                                    )}

                                                    <div className="pt-1 border-t border-[#17302B]/10 my-1" />

                                                    <Link
                                                        href={route('logout')}
                                                        method="post"
                                                        as="button"
                                                        onClick={() => setMenuProfilBuka(false)}
                                                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-all text-left"
                                                    >
                                                        <LogOut className="w-4 h-4" />
                                                        <span>Keluar (Logout)</span>
                                                    </Link>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link
                                    href={route('login')}
                                    className="text-xs sm:text-sm font-semibold text-[#17302B] hover:text-[#2F6B4F] px-2.5 py-1.5 rounded-lg border border-[#17302B]/10 hover:border-[#2F6B4F]"
                                >
                                    Masuk
                                </Link>
                                <a
                                    href="/#kolam-rw"
                                    onClick={handleMulaiBelanja}
                                    className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white text-xs font-semibold tracking-wide transition-all shadow-sm"
                                >
                                    Mulai Belanja
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Mobile App Style Bottom Navigation Tab Bar (Hanya tampil di mobile < md, selalu terlihat) */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 z-[100] h-16 bg-white/95 backdrop-blur-lg border-t border-[#17302B]/10 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-2 flex items-center">
                <div className={`grid ${isAdminOrSuperadmin ? 'grid-cols-4' : 'grid-cols-5'} items-center justify-around w-full max-w-md mx-auto`}>
                    {/* Tab 1: Beranda */}
                    <Link
                        href="/"
                        onClick={() => onTutupKeranjang?.()}
                        className={`flex flex-col items-center justify-center py-1 transition-all ${
                            isBeranda && !window.location.hash
                                ? 'text-[#2F6B4F] font-bold'
                                : 'text-stone-500 hover:text-[#17302B]'
                        }`}
                    >
                        <div
                            className={`p-1 rounded-full ${
                                isBeranda && !window.location.hash ? 'bg-[#2F6B4F]/10' : ''
                            }`}
                        >
                            <Home className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] mt-0.5 tracking-tight">Beranda</span>
                    </Link>

                    {/* Tab 2: Katalog (Menuju Section RW Penyedia Lele) */}
                    <a
                        href="/#kolam-rw"
                        onClick={(e) => { handleMulaiBelanja(e); onTutupKeranjang?.(); }}
                        className="flex flex-col items-center justify-center py-1 text-stone-500 hover:text-[#2F6B4F] transition-all"
                    >
                        <div className="p-1 rounded-full hover:bg-[#2F6B4F]/10">
                            <Fish className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] mt-0.5 tracking-tight">Katalog</span>
                    </a>

                    {/* Tab 3: Keranjang Belanja (Hanya tampil jika bukan Admin RW atau Superadmin) */}
                    {!isAdminOrSuperadmin && (
                        onBukaKeranjang ? (
                            <button
                                type="button"
                                onClick={onBukaKeranjang}
                                className="flex flex-col items-center justify-center py-1 relative text-stone-500 hover:text-[#2F6B4F] transition-all cursor-pointer"
                            >
                                <div className="relative p-1 rounded-full">
                                    <ShoppingBag className="w-5 h-5" />
                                    {jumlahItem > 0 && (
                                        <span className="absolute -top-1 -right-1 bg-[#EE7358] text-white font-extrabold text-[9px] w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                                            {jumlahItem}
                                        </span>
                                    )}
                                </div>
                                <span className="text-[10px] mt-0.5 tracking-tight">Keranjang</span>
                            </button>
                        ) : (
                            <Link
                                href={route('user.checkout')}
                                className={`flex flex-col items-center justify-center py-1 relative transition-all ${
                                    isKeranjang
                                        ? 'text-[#2F6B4F] font-bold'
                                        : 'text-stone-500 hover:text-[#2F6B4F]'
                                }`}
                            >
                                <div
                                    className={`relative p-1 rounded-full ${
                                        isKeranjang ? 'bg-[#2F6B4F]/10' : ''
                                    }`}
                                >
                                    <ShoppingBag className="w-5 h-5" />
                                    {jumlahItem > 0 && (
                                        <span className="absolute -top-1 -right-1 bg-[#EE7358] text-white font-extrabold text-[9px] w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                                            {jumlahItem}
                                        </span>
                                    )}
                                </div>
                                <span className="text-[10px] mt-0.5 tracking-tight">Keranjang</span>
                            </Link>
                        )
                    )}

                    {/* Tab 4: Jaringan RW */}
                    <a
                        href="/#jaringan-rw"
                        onClick={() => onTutupKeranjang?.()}
                        className="flex flex-col items-center justify-center py-1 text-stone-500 hover:text-[#2F6B4F] transition-all"
                    >
                        <div className="p-1 rounded-full hover:bg-[#2F6B4F]/10">
                            <MapPin className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] mt-0.5 tracking-tight">Peta RW</span>
                    </a>

                    {/* Tab 5: Akun / Pesanan / Panel RW / Superadmin */}
                    {auth.user ? (
                        auth.user.role === 'admin' ? (
                            <Link
                                href={route('admin.dashboard')}
                                onClick={() => onTutupKeranjang?.()}
                                className="flex flex-col items-center justify-center py-1 text-stone-500 hover:text-[#2F6B4F] transition-all"
                            >
                                <div className="p-1 rounded-full hover:bg-[#2F6B4F]/10">
                                    <LayoutDashboard className="w-5 h-5 text-[#2F6B4F]" />
                                </div>
                                <span className="text-[10px] mt-0.5 tracking-tight font-semibold text-[#2F6B4F]">
                                    Panel RW
                                </span>
                            </Link>
                        ) : auth.user.role === 'superadmin' ? (
                            <Link
                                href={route('superadmin.dashboard')}
                                onClick={() => onTutupKeranjang?.()}
                                className="flex flex-col items-center justify-center py-1 text-stone-500 hover:text-[#EE7358] transition-all"
                            >
                                <div className="p-1 rounded-full hover:bg-[#EE7358]/10">
                                    <LayoutDashboard className="w-5 h-5 text-[#EE7358]" />
                                </div>
                                <span className="text-[10px] mt-0.5 tracking-tight font-semibold text-[#EE7358]">
                                    Pusat
                                </span>
                            </Link>
                        ) : (
                            <Link
                                href={route('user.orders.index')}
                                onClick={() => onTutupKeranjang?.()}
                                className={`flex flex-col items-center justify-center py-1 transition-all ${
                                    isPesanan
                                        ? 'text-[#2F6B4F] font-bold'
                                        : 'text-stone-500 hover:text-[#17302B]'
                                }`}
                            >
                                <div
                                    className={`p-1 rounded-full ${
                                        isPesanan ? 'bg-[#2F6B4F]/10' : ''
                                    }`}
                                >
                                    <Package className="w-5 h-5" />
                                </div>
                                <span className="text-[10px] mt-0.5 tracking-tight">Pesanan</span>
                            </Link>
                        )
                    ) : (
                        <Link
                            href={route('login')}
                            onClick={() => onTutupKeranjang?.()}
                            className="flex flex-col items-center justify-center py-1 text-stone-500 hover:text-[#2F6B4F] transition-all"
                        >
                            <div className="p-1 rounded-full hover:bg-[#2F6B4F]/10">
                                <User className="w-5 h-5" />
                            </div>
                            <span className="text-[10px] mt-0.5 tracking-tight">Masuk</span>
                        </Link>
                    )}
                </div>
            </nav>
        </>
    );
}
