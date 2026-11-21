import { Link, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import FlashMessage from '@/Components/FlashMessage';
import {
    LayoutDashboard,
    Network,
    Fish,
    ShoppingBag,
    CreditCard,
    FileSpreadsheet,
    Users,
    BarChart3,
    Home,
    LogOut,
    Menu,
    X,
} from 'lucide-react';
import { PropsWithChildren, useState } from 'react';

export default function SuperadminLayout({ children }: PropsWithChildren) {
    const { auth } = usePage<PageProps>().props;
    const currentUrl = window.location.pathname;
    const [menuLainnyaTerbuka, setMenuLainnyaTerbuka] = useState(false);

    const navItemsUtama = [
        {
            nama: 'Dashboard Pusat',
            labelMobile: 'Dashboard',
            href: route('superadmin.dashboard'),
            active: currentUrl === '/superadmin/dashboard',
            icon: LayoutDashboard,
        },
        {
            nama: 'Semua Pesanan',
            labelMobile: 'Pesanan',
            href: route('superadmin.orders.index'),
            active: currentUrl.startsWith('/superadmin/pesanan'),
            icon: ShoppingBag,
        },
        {
            nama: 'Produk & Harga',
            labelMobile: 'Produk',
            href: route('superadmin.products.index'),
            active: currentUrl.startsWith('/superadmin/produk'),
            icon: Fish,
        },
        {
            nama: 'Jaringan RW',
            labelMobile: 'Peta RW',
            href: route('superadmin.rw.index'),
            active: currentUrl.startsWith('/superadmin/rw'),
            icon: Network,
        },
    ];

    const navItemsLainnya = [
        {
            nama: 'Pembayaran Midtrans',
            href: route('superadmin.payments.index'),
            active: currentUrl.startsWith('/superadmin/pembayaran'),
            icon: CreditCard,
        },
        {
            nama: 'Kelola Admin RW',
            href: route('superadmin.admins.index'),
            active: currentUrl.startsWith('/superadmin/admin-rw'),
            icon: Users,
        },
        {
            nama: 'Laporan & Rekap',
            href: route('superadmin.reports.index'),
            active: currentUrl === '/superadmin/laporan',
            icon: BarChart3,
        },
    ];

    const semuaNavItemsDesktop = [
        ...navItemsUtama,
        ...navItemsLainnya,
    ];

    const isLainnyaActive = navItemsLainnya.some((item) => item.active);

    return (
        <div className="min-h-screen bg-[#F6F2EA] text-[#17302B] font-sans flex flex-col lg:flex-row">
            <FlashMessage />

            {/* Desktop Sidebar (Hanya tampil di lg ke atas) */}
            <aside className="hidden lg:flex w-64 bg-[#17302B] text-white shrink-0 flex-col justify-between p-6 h-screen sticky top-0 overflow-y-auto">
                <div className="space-y-8">
                    {/* Brand */}
                    <div>
                        <Link href="/" className="flex items-center gap-2">
                            <span className="font-extrabold text-2xl tracking-tight text-white">
                                lelekita<span className="text-[#EE7358]">.</span>
                            </span>
                        </Link>
                        <div className="mt-2 text-xs font-semibold px-2.5 py-1 rounded-md bg-[#EE7358]/20 text-[#EE7358] inline-block">
                            Superadmin Pusat
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="space-y-1.5">
                        {semuaNavItemsDesktop.map((item) => {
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

                    {/* Export Shortcuts */}
                    <div className="pt-4 border-t border-white/10 space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-white/50 px-1">
                            Laporan Native CSV
                        </div>
                        <a
                            href={route('superadmin.reports.sales_csv')}
                            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/70 hover:bg-white/10 hover:text-white transition-colors"
                        >
                            <FileSpreadsheet className="w-3.5 h-3.5 text-[#8DBF6A]" />
                            <span>Export Penjualan CSV</span>
                        </a>
                        <a
                            href={route('superadmin.reports.stock_csv')}
                            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/70 hover:bg-white/10 hover:text-white transition-colors"
                        >
                            <FileSpreadsheet className="w-3.5 h-3.5 text-[#8DBF6A]" />
                            <span>Export Stok RW CSV</span>
                        </a>
                    </div>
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
                {/* Top Bar (Selalu ada di semua layar, info nama akun & logout selalu tampak) */}
                <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#17302B]/10 px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between shadow-xs">
                    {/* Kiri: Brand & Label Superadmin */}
                    <div className="flex items-center gap-2 sm:gap-3">
                        <Link href="/" className="lg:hidden flex items-center gap-1">
                            <span className="font-extrabold text-lg sm:text-xl text-[#17302B]">
                                lelekita<span className="text-[#EE7358]">.</span>
                            </span>
                        </Link>
                        <div className="text-xs font-semibold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-[#EE7358]/10 text-[#EE7358]">
                            Superadmin Pusat
                        </div>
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

                {/* Konten Utama */}
                <main className="flex-1 p-4 sm:p-6 lg:p-10 pb-24 lg:pb-10 overflow-y-auto">
                    {children}
                </main>
            </div>

            {/* Modal / Bottom Sheet Menu Lainnya untuk Mobile */}
            {menuLainnyaTerbuka && (
                <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end">
                    <div
                        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
                        onClick={() => setMenuLainnyaTerbuka(false)}
                    />
                    <div className="relative bg-white rounded-t-3xl p-6 shadow-2xl z-10 space-y-4 max-h-[80vh] overflow-y-auto border-t border-[#17302B]/10">
                        <div className="flex items-center justify-between pb-3 border-b border-[#17302B]/10">
                            <div>
                                <h3 className="font-bold text-base text-[#17302B]">Menu Pusat Lainnya</h3>
                                <p className="text-xs text-stone-500">Akses fitur administratif & laporan</p>
                            </div>
                            <button
                                onClick={() => setMenuLainnyaTerbuka(false)}
                                className="p-2 rounded-full hover:bg-stone-100 text-stone-500"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Fitur Tambahan */}
                        <div className="grid grid-cols-1 gap-2">
                            {navItemsLainnya.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <Link
                                        key={item.nama}
                                        href={item.href}
                                        onClick={() => setMenuLainnyaTerbuka(false)}
                                        className={`flex items-center gap-3 p-3 rounded-2xl text-xs font-bold transition-all ${
                                            item.active
                                                ? 'bg-[#2F6B4F] text-white shadow-sm'
                                                : 'bg-stone-50 text-[#17302B] hover:bg-stone-100'
                                        }`}
                                    >
                                        <Icon className="w-5 h-5 shrink-0" />
                                        <span className="text-sm">{item.nama}</span>
                                    </Link>
                                );
                            })}
                        </div>

                        {/* Export Shortcuts */}
                        <div className="pt-3 border-t border-stone-200 space-y-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                Download Laporan CSV
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                                <a
                                    href={route('superadmin.reports.sales_csv')}
                                    className="flex items-center gap-2 p-2.5 rounded-xl bg-stone-50 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                                >
                                    <FileSpreadsheet className="w-4 h-4 text-[#2F6B4F]" />
                                    <span>Penjualan</span>
                                </a>
                                <a
                                    href={route('superadmin.reports.stock_csv')}
                                    className="flex items-center gap-2 p-2.5 rounded-xl bg-stone-50 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                                >
                                    <FileSpreadsheet className="w-4 h-4 text-[#2F6B4F]" />
                                    <span>Stok RW</span>
                                </a>
                            </div>
                        </div>

                        {/* Toko Publik Link */}
                        <div className="pt-2">
                            <Link
                                href="/"
                                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-stone-100 text-stone-700 font-semibold text-xs hover:bg-stone-200"
                            >
                                <Home className="w-4 h-4" />
                                <span>Lihat Beranda Publik</span>
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            {/* Mobile App Style Bottom Navigation Tab Bar (Hanya tampil di tampilan mobile < lg) */}
            <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-t border-[#17302B]/10 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-2 py-1.5">
                <div className="grid grid-cols-5 items-center justify-around max-w-md mx-auto">
                    {navItemsUtama.map((item) => {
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

                    {/* Tab 5: Menu Lainnya (Toggles Bottom Sheet) */}
                    <button
                        onClick={() => setMenuLainnyaTerbuka(true)}
                        className={`flex flex-col items-center justify-center py-1 transition-all ${
                            isLainnyaActive || menuLainnyaTerbuka
                                ? 'text-[#EE7358] font-bold'
                                : 'text-stone-500 hover:text-[#EE7358]'
                        }`}
                    >
                        <div
                            className={`p-1 rounded-full ${
                                isLainnyaActive ? 'bg-[#EE7358]/10' : ''
                            }`}
                        >
                            <Menu className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] mt-0.5 tracking-tight">Lainnya</span>
                    </button>
                </div>
            </nav>
        </div>
    );
}
