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
    Fish,
} from 'lucide-react';
import { PropsWithChildren } from 'react';

export default function AdminLayout({ children }: PropsWithChildren) {
    const { auth } = usePage<PageProps>().props;
    const currentUrl = window.location.pathname;

    const navItems = [
        {
            nama: 'Dashboard',
            href: route('admin.dashboard'),
            active: currentUrl === '/admin/dashboard',
            icon: LayoutDashboard,
        },
        {
            nama: 'Pesanan Masuk',
            href: route('admin.orders.index'),
            active: currentUrl.startsWith('/admin/pesanan'),
            icon: Package,
        },
        {
            nama: 'Stock Opname',
            href: route('admin.stock_opname.index'),
            active: currentUrl.startsWith('/admin/stock-opname'),
            icon: ClipboardCheck,
        },
        {
            nama: 'Profil & Lokasi RW',
            href: route('admin.rw_profile.edit'),
            active: currentUrl.startsWith('/admin/profil-rw'),
            icon: MapPin,
        },
    ];

    return (
        <div className="min-h-screen bg-[#F6F2EA] text-[#17302B] font-sans flex flex-col md:flex-row">
            <FlashMessage />

            {/* Sidebar */}
            <aside className="w-full md:w-64 bg-[#17302B] text-white shrink-0 flex flex-col justify-between p-6">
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

                    {/* Navigation */}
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
                            <span>Landing</span>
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

            {/* Main Content Area */}
            <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
                {children}
            </main>
        </div>
    );
}
