import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { KeyRound, ArrowLeft } from 'lucide-react';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('password.email'));
    };

    return (
        <GuestLayout>
            <Head title="Lupa Kata Sandi - LeleKita" />

            <div className="mb-6">
                <div className="flex items-center gap-2 mb-1">
                    <KeyRound className="w-5 h-5 text-[#2F6B4F]" />
                    <h1 className="text-xl font-black text-[#17302B]">Lupa Kata Sandi?</h1>
                </div>
                <p className="text-xs text-[#17302B]/70 leading-relaxed">
                    Masukkan alamat email yang terdaftar. Kami akan mengirimkan tautan untuk mengatur ulang kata sandi akun Anda.
                </p>
            </div>

            {status && (
                <div className="mb-4 p-3 rounded-xl bg-[#8DBF6A]/20 border border-[#8DBF6A]/40 text-xs font-bold text-[#2F6B4F]">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="space-y-4">
                <div>
                    <InputLabel htmlFor="email" value="Alamat Email Terdaftar" />
                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        placeholder="nama@email.com"
                        isFocused={true}
                        onChange={(e) => setData('email', e.target.value)}
                        required
                    />
                    <InputError message={errors.email} className="mt-1.5" />
                </div>

                <div className="pt-2">
                    <PrimaryButton
                        className="w-full !py-3 text-xs tracking-wider"
                        disabled={processing}
                    >
                        {processing ? 'Mengirim Tautan...' : 'Kirim Tautan Reset Sandi'}
                    </PrimaryButton>
                </div>
            </form>

            <div className="mt-6 pt-4 border-t border-[#17302B]/10 text-center">
                <Link
                    href={route('login')}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2F6B4F] hover:text-[#17302B] transition-colors"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Kembali ke Halaman Masuk</span>
                </Link>
            </div>
        </GuestLayout>
    );
}
