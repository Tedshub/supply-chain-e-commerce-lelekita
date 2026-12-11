import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler, useEffect, useState } from 'react';
import { LogIn, KeyRound, Eye, EyeOff } from 'lucide-react';
import AOS from 'aos';

export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const [tampilPassword, setTampilPassword] = useState(false);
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
                    <div className="relative">
                        <TextInput
                            id="password"
                            type={tampilPassword ? 'text' : 'password'}
                            name="password"
                            value={data.password}
                            className="block w-full pr-10"
                            autoComplete="current-password"
                            placeholder="••••••••"
                            onChange={(e) => setData('password', e.target.value)}
                        />
                        <button
                            type="button"
                            onClick={() => setTampilPassword(!tampilPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#17302B] transition-colors focus:outline-none cursor-pointer"
                            aria-label={tampilPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                        >
                            {tampilPassword ? (
                                <EyeOff className="w-4 h-4" />
                            ) : (
                                <Eye className="w-4 h-4" />
                            )}
                        </button>
                    </div>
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

            {/* Link to Register (Dinonaktifkan, akun dibuat oleh Superadmin) */}
            {/* <div className="mt-6 pt-4 border-t border-[#17302B]/10 text-center space-y-1.5 text-xs text-[#17302B]/70" data-aos="fade-up" data-aos-delay="200">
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
            </div> */}
        </GuestLayout>
    );
}
