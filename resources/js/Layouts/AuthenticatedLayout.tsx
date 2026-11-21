import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, ReactNode } from 'react';
import { Home, LayoutDashboard, LogOut, Package, User } from 'lucide-react';
import { PageProps } from '@/types';

export default function Authenticated({
    header,
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const { auth } = usePage<PageProps>().props;
    const user = auth.user;

    const roleDashboardRoute =
        user.role === 'admin'
            ? route('admin.dashboard')
            : user.role === 'superadmin'
              ? route('superadmin.dashboard')
              : route('user.orders.index');

    const roleDashboardLabel =
        user.role === 'admin'
            ? 'Panel RW'
            : user.role === 'superadmin'
              ? 'Superadmin'
              : 'Pesanan';

    return (
        <div className="min-h-screen bg-[#F6F2EA] text-[#17302B] font-sans flex flex-col">
            {/* Top Navigation */}
            <nav className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#17302B]/10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 justify-between items-center">
                        <div className="flex items-center gap-6">
                            <Link href="/" className="flex items-center gap-1 group">
                                <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-[#17302B]">
                                    lelekita<span className="text-[#EE7358]">.</span>
                                </span>
                            </Link>

                            <div className="hidden sm:flex items-center gap-4 text-xs font-semibold">
                                <Link
                                    href={roleDashboardRoute}
                                    className="px-3 py-1.5 rounded-lg bg-[#2F6B4F]/10 text-[#2F6B4F] hover:bg-[#2F6B4F]/20 transition-colors"
                                >
                                    {roleDashboardLabel}
                                </Link>
                                <Link
                                    href="/"
                                    className="text-stone-600 hover:text-[#17302B] transition-colors"
                                >
                                    Toko Publik
                                </Link>
                            </div>
                        </div>

                        {/* User Account Info & Logout (Selalu berada di navigasi) */}
                        <div className="flex items-center gap-3">
                            <div className="text-right">
                                <div className="text-xs sm:text-sm font-bold text-[#17302B] leading-tight truncate max-w-[120px] sm:max-w-[200px]">
                                    {user.name}
                                </div>
                                <div className="text-[10px] text-stone-500 leading-tight hidden sm:block truncate">
                                    {user.email}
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
                    </div>
                </div>
            </nav>

            {header && (
                <header className="bg-white/80 border-b border-[#17302B]/10 shadow-xs">
                    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                        {header}
                    </div>
                </header>
            )}

            <main className="flex-1 pb-24 md:pb-12">{children}</main>

            {/* Mobile App Style Bottom Navigation Tab Bar */}
            <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-[#17302B]/10 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-2 py-1.5">
                <div className="grid grid-cols-4 items-center justify-around max-w-md mx-auto">
                    <Link
                        href="/"
                        className="flex flex-col items-center justify-center py-1 text-stone-500 hover:text-[#2F6B4F]"
                    >
                        <div className="p-1 rounded-full">
                            <Home className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] mt-0.5">Beranda</span>
                    </Link>

                    <Link
                        href={roleDashboardRoute}
                        className="flex flex-col items-center justify-center py-1 text-stone-500 hover:text-[#2F6B4F]"
                    >
                        <div className="p-1 rounded-full">
                            {user.role === 'user' ? (
                                <Package className="w-5 h-5" />
                            ) : (
                                <LayoutDashboard className="w-5 h-5" />
                            )}
                        </div>
                        <span className="text-[10px] mt-0.5">{roleDashboardLabel}</span>
                    </Link>

                    <Link
                        href={route('profile.edit')}
                        className="flex flex-col items-center justify-center py-1 text-[#2F6B4F] font-bold"
                    >
                        <div className="p-1 rounded-full bg-[#2F6B4F]/10">
                            <User className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] mt-0.5">Profil</span>
                    </Link>

                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="flex flex-col items-center justify-center py-1 text-rose-500 hover:text-rose-700"
                    >
                        <div className="p-1 rounded-full">
                            <LogOut className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] mt-0.5">Keluar</span>
                    </Link>
                </div>
            </nav>
        </div>
    );
}
