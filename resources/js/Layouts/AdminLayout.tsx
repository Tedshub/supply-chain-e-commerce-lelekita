import { Link, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import FlashMessage from '@/Components/FlashMessage';
import {
    LayoutDashboard,
    Package,
    ClipboardCheck,
    MapPin,
    LogOut,
    Home,
} from 'lucide-react';
import { PropsWithChildren } from 'react';

export default function AdminLayout({ children }: PropsWithChildren) {
    const { auth } = usePage<PageProps>().props;
    const currentUrl = window.location.pathname;

    const navItems = [
        {
            nama: 'Dashboard',
            labelMobile: 'Dashboard',
            href: route('admin.dashboard'),
            active: currentUrl === '/admin/dashboard',
            icon: LayoutDashboard,
        },
        {
            nama: 'Pesanan Masuk',
            labelMobile: 'Pesanan',
            href: route('admin.orders.index'),
            active: currentUrl.startsWith('/admin/pesanan'),
            icon: Package,
        },
        {
            nama: 'Stock Opname',
            labelMobile: 'Stok',
            href: route('admin.stock_opname.index'),
            active: currentUrl.startsWith('/admin/stock-opname'),
            icon: ClipboardCheck,
        },
        {
            nama: 'Profil & Lokasi RW',
            labelMobile: 'Profil RW',
            href: route('admin.rw_profile.edit'),
            active: currentUrl.startsWith('/admin/profil-rw'),
            icon: MapPin,
        },
    ];

    return (
        <div className="min-h-screen bg-[#F6F2EA] text-[#17302B] font-sans flex flex-col lg:flex-row">
            <FlashMessage />

            {/* Desktop Sidebar (Hanya tampil di lg ke atas) */}
            <aside className="hidden lg:flex w-64 bg-[#17302B] text-white shrink-0 flex-col justify-between p-6 h-screen sticky top-0">
                <div className="space-y-8">
                    {/* Brand */}
                    <div>
                        <Link href="/" className="flex items-center gap-2">
                            <span className="font-extrabold text-2xl tracking-tight text-white">
                                lelekita<span className="text-[#EE7358]">.</span>
                            </span>
                        </Link>
                        <div className="mt-2 text-xs font-semibold px-2.5 py-1 rounded-md bg-[#8DBF6A]/20 text-[#8DBF6A] inline-block">
                            {auth.user?.rw?.nama || 'Panel Admin RW'}
                        </div>
                    </div>

                    {/* Navigation Links */}
                    <nav className="space-y-1.5">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.nama}
                                    href={item.href}
                                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                        item.active
                                            ? 'bg-[#2F6B4F] text-white shadow-sm'
                                            : 'text-white/70 hover:bg-white/10 hover:text-white'
                                    }`}
                                >
                                    <Icon className="w-4 h-4 shrink-0" />
                                    <span>{item.nama}</span>
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {/* Footer User Info */}
                <div className="pt-6 border-t border-white/10 space-y-3">
                    <div className="text-xs">
                        <div className="font-bold text-white truncate">{auth.user?.name}</div>
                        <div className="text-white/50 truncate text-[11px]">{auth.user?.email}</div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 text-xs text-white/70 hover:text-white"
                        >
                            <Home className="w-3.5 h-3.5" />
                            <span>Beranda</span>
                        </Link>

                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="inline-flex items-center gap-1 text-xs text-rose-300 hover:text-rose-100"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Keluar</span>
                        </Link>
                    </div>
                </div>
            </aside>

            {/* Area Kanan: Top Bar + Konten Utama */}
            <div className="flex-1 flex flex-col min-h-screen min-w-0">
                {/* Top Bar (Selalu ada di semua layar, info user & logout selalu terlihat) */}
                <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#17302B]/10 px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between shadow-xs">
                    {/* Kiri: Brand (Mobile) */}
                    <div className="flex items-center gap-2 sm:gap-3">
                        <Link href="/" className="lg:hidden flex items-center gap-1">
                            <span className="font-extrabold text-lg sm:text-xl text-[#17302B]">
                                lelekita<span className="text-[#EE7358]">.</span>
                            </span>
                        </Link>
                    </div>

                    {/* Kanan: Info Akun + Tombol Logout (Selalu berada di navigasi) */}
                    <div className="flex items-center gap-2 sm:gap-4">
                        <div className="text-right">
                            <div className="text-xs sm:text-sm font-bold text-[#17302B] leading-tight truncate max-w-[120px] sm:max-w-[200px]">
                                {auth.user?.name}
                            </div>
                            <div className="text-[10px] text-stone-500 leading-tight hidden sm:block truncate">
                                {auth.user?.email}
                            </div>
                        </div>

                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:text-white hover:bg-rose-600 border border-rose-200 transition-colors"
                            title="Keluar dari akun"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Keluar</span>
                        </Link>
                    </div>
                </header>

                {/* Konten Utama (Diberi padding bottom di mobile agar tidak terhalang bottom tab bar) */}
                <main className="flex-1 p-4 sm:p-6 lg:p-10 pb-24 lg:pb-10 overflow-y-auto">
                    {children}
                </main>
            </div>

            {/* Mobile App Style Bottom Navigation Tab Bar (Hanya tampil di tampilan mobile < lg) */}
            <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-t border-[#17302B]/10 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-2 py-1.5">
                <div className="grid grid-cols-5 items-center justify-around max-w-md mx-auto">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.nama}
                                href={item.href}
                                className={`flex flex-col items-center justify-center py-1 transition-all ${
                                    item.active
                                        ? 'text-[#2F6B4F] font-bold'
                                        : 'text-stone-500 hover:text-[#17302B]'
                                }`}
                            >
                                <div
                                    className={`p-1 rounded-full ${
                                        item.active ? 'bg-[#2F6B4F]/10' : ''
                                    }`}
                                >
                                    <Icon className="w-5 h-5" />
                                </div>
                                <span className="text-[10px] mt-0.5 tracking-tight">
                                    {item.labelMobile}
                                </span>
                            </Link>
                        );
                    })}

                    {/* Tab 5: Beranda Publik */}
                    <Link
                        href="/"
                        className="flex flex-col items-center justify-center py-1 text-stone-500 hover:text-[#2F6B4F] transition-all"
                    >
                        <div className="p-1 rounded-full hover:bg-[#2F6B4F]/10">
                            <Home className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] mt-0.5 tracking-tight">Beranda</span>
                    </Link>
                </div>
            </nav>
        </div>
    );
}
