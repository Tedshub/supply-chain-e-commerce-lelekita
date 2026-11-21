import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import { User, LogOut, Package, LayoutDashboard, Home } from 'lucide-react';

interface UserDropdownProps {
    className?: string;
}

export default function UserDropdown({ className = '' }: UserDropdownProps) {
    const { auth } = usePage<PageProps>().props;
    const [open, setOpen] = useState(false);

    if (!auth.user) return null;

    const user = auth.user;

    return (
        <div className={`relative ${className}`}>
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className={`p-2 rounded-full border transition-all flex items-center justify-center ${
                    open
                        ? 'bg-[#2F6B4F] text-white border-[#2F6B4F] shadow-sm'
                        : 'bg-white border-[#17302B]/10 hover:border-[#2F6B4F] text-[#17302B] hover:text-[#2F6B4F] shadow-xs'
                }`}
                title="Menu Akun"
                aria-label="Menu Akun"
            >
                <User className="w-4 h-4" />
            </button>

            {open && (
                <>
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setOpen(false)}
                    />

                    {/* Dropdown Card */}
                    <div className="absolute right-0 top-full mt-2 w-60 rounded-3xl bg-[#F6F2EA] border border-[#17302B]/15 shadow-2xl p-2.5 z-50 animate-in fade-in zoom-in-95 duration-150 text-left">
                        {/* User Info Header */}
                        <div className="p-3 bg-white rounded-2xl border border-[#17302B]/5 mb-1.5 shadow-xs">
                            <div className="font-extrabold text-xs text-[#17302B] truncate">
                                {user.name}
                            </div>
                            <div className="text-[11px] text-stone-500 truncate mt-0.5">
                                {user.email}
                            </div>
                            <div className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#8DBF6A]/20 text-[#2F6B4F]">
                                {user.role === 'admin'
                                    ? user.rw?.nama || 'Admin RW'
                                    : user.role === 'superadmin'
                                      ? 'Superadmin'
                                      : 'Pembeli'}
                            </div>
                        </div>

                        <div className="space-y-1">
                            <Link
                                href={route('profile.edit')}
                                onClick={() => setOpen(false)}
                                className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-[#17302B] hover:text-[#2F6B4F] hover:bg-white rounded-xl transition-all"
                            >
                                <User className="w-4 h-4 text-[#2F6B4F]" />
                                <span>Edit Profil</span>
                            </Link>

                            {/* Direct Link to Front Store / Beranda */}
                            <Link
                                href="/"
                                onClick={() => setOpen(false)}
                                className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-[#17302B] hover:text-[#2F6B4F] hover:bg-white rounded-xl transition-all"
                            >
                                <Home className="w-4 h-4 text-[#2F6B4F]" />
                                <span>Toko Publik</span>
                            </Link>

                            {user.role === 'user' && (
                                <Link
                                    href={route('user.orders.index')}
                                    onClick={() => setOpen(false)}
                                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-[#17302B] hover:text-[#2F6B4F] hover:bg-white rounded-xl transition-all"
                                >
                                    <Package className="w-4 h-4 text-[#2F6B4F]" />
                                    <span>Pesanan Saya</span>
                                </Link>
                            )}

                            {user.role === 'admin' && (
                                <Link
                                    href={route('admin.dashboard')}
                                    onClick={() => setOpen(false)}
                                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-[#17302B] hover:text-[#2F6B4F] hover:bg-white rounded-xl transition-all"
                                >
                                    <LayoutDashboard className="w-4 h-4 text-[#2F6B4F]" />
                                    <span>Panel Admin RW</span>
                                </Link>
                            )}

                            {user.role === 'superadmin' && (
                                <Link
                                    href={route('superadmin.dashboard')}
                                    onClick={() => setOpen(false)}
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
                                onClick={() => setOpen(false)}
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
    );
}
