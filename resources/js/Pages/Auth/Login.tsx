import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler, useEffect } from 'react';
import { LogIn, KeyRound } from 'lucide-react';
import AOS from 'aos';

export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    useEffect(() => {
        AOS.refresh();
    }, []);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    const isiAkunDemo = (emailDemo: string) => {
        setData({
            email: emailDemo,
            password: 'password',
            remember: true,
        });
    };

    return (
        <GuestLayout>
            <Head title="Masuk - LeleKita" />

            <div className="mb-6" data-aos="fade-up">
                <div className="flex items-center gap-2 mb-1">
                    <LogIn className="w-5 h-5 text-[#2F6B4F]" />
                    <h1 className="text-xl font-black text-[#17302B]">Masuk ke Akun</h1>
                </div>
                <p className="text-xs text-[#17302B]/70">
                    Akses pesanan lele segar Anda dan kelola alokasi pengambilan RW.
                </p>
            </div>

            {status && (
                <div className="mb-4 p-3 rounded-xl bg-[#8DBF6A]/20 border border-[#8DBF6A]/40 text-xs font-bold text-[#2F6B4F]" data-aos="fade-up">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="space-y-4" data-aos="fade-up" data-aos-delay="100">
                <div>
                    <InputLabel htmlFor="email" value="Alamat Email" />
                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        placeholder="nama@email.com"
                        isFocused={true}
                        onChange={(e) => setData('email', e.target.value)}
                    />
                    <InputError message={errors.email} className="mt-1.5" />
                </div>

                <div>
                    <div className="flex items-center justify-between mb-1.5">
                        <InputLabel htmlFor="password" value="Kata Sandi" className="!mb-0" />
                        {canResetPassword && (
                            <Link
                                href={route('password.request')}
                                className="text-xs font-bold text-[#EE7358] hover:text-[#d95d43] transition-colors"
                            >
                                Lupa kata sandi?
                            </Link>
                        )}
                    </div>
                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className="block w-full"
                        autoComplete="current-password"
                        placeholder="••••••••"
                        onChange={(e) => setData('password', e.target.value)}
                    />
                    <InputError message={errors.password} className="mt-1.5" />
                </div>

                <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center cursor-pointer select-none">
                        <Checkbox
                            name="remember"
                            checked={data.remember}
                            onChange={(e) =>
                                setData('remember', (e.target.checked || false) as false)
                            }
                        />
                        <span className="ms-2 text-xs font-medium text-[#17302B]/80">
                            Ingat sesi saya
                        </span>
                    </label>
                </div>

                <div className="pt-2">
                    <PrimaryButton
                        className="w-full !py-3 text-xs tracking-wider"
                        disabled={processing}
                    >
                        {processing ? 'Memproses...' : 'Masuk Sekarang'}
                    </PrimaryButton>
                </div>
            </form>

            {/* Quick Demo Fill Helper */}
            <div className="mt-6 pt-5 border-t border-[#17302B]/10" data-aos="fade-up" data-aos-delay="150">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2.5">
                    <KeyRound className="w-3.5 h-3.5 text-[#2F6B4F]" />
                    <span>Akun Demo Cepat (Klik untuk Isi):</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                    <button
                        type="button"
                        onClick={() => isiAkunDemo('warga.kembangarum@lelekita.id')}
                        className="px-2 py-1.5 rounded-lg border border-gray-200 hover:border-[#2F6B4F] hover:bg-[#F6F2EA] text-[#17302B] font-medium transition-colors text-center truncate"
                        title="Pembeli: warga.kembangarum@lelekita.id / password"
                    >
                        Pembeli
                    </button>
                    <button
                        type="button"
                        onClick={() => isiAkunDemo('banguds@lelekita.id')}
                        className="px-2 py-1.5 rounded-lg border border-gray-200 hover:border-[#2F6B4F] hover:bg-[#F6F2EA] text-[#17302B] font-medium transition-colors text-center truncate"
                        title="Admin RW: banguds@lelekita.id / password"
                    >
                        Admin RW
                    </button>
                    <button
                        type="button"
                        onClick={() => isiAkunDemo('superadmin@lelekita.id')}
                        className="px-2 py-1.5 rounded-lg border border-gray-200 hover:border-[#2F6B4F] hover:bg-[#F6F2EA] text-[#17302B] font-medium transition-colors text-center truncate"
                        title="Superadmin: superadmin@lelekita.id / password"
                    >
                        Superadmin
                    </button>
                </div>
            </div>

            {/* Link to Register */}
            <div className="mt-6 pt-4 border-t border-[#17302B]/10 text-center space-y-1.5 text-xs text-[#17302B]/70" data-aos="fade-up" data-aos-delay="200">
                <div>
                    Belum memiliki akun?{' '}
                    <Link
                        href={route('register')}
                        className="font-bold text-[#2F6B4F] hover:text-[#17302B] underline transition-colors"
                    >
                        Daftar Akun Pembeli
                    </Link>
                </div>
                <div>
                    Pengurus kolam warga?{' '}
                    <Link
                        href={route('register', { role: 'admin_rw' })}
                        className="font-bold text-[#EE7358] hover:text-[#d95d43] underline transition-colors"
                    >
                        Daftar Pengelola RW
                    </Link>
                </div>
            </div>
        </GuestLayout>
    );
}
