import PrimaryButton from '@/Components/PrimaryButton';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { MailCheck } from 'lucide-react';

export default function VerifyEmail({ status }: { status?: string }) {
    const { post, processing } = useForm({});

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('verification.send'));
    };

    return (
        <GuestLayout>
            <Head title="Verifikasi Email - LeleKita" />

            <div className="mb-6">
                <div className="flex items-center gap-2 mb-1">
                    <MailCheck className="w-5 h-5 text-[#2F6B4F]" />
                    <h1 className="text-xl font-black text-[#17302B]">Verifikasi Alamat Email</h1>
                </div>
                <p className="text-xs text-[#17302B]/70 leading-relaxed">
                    Terima kasih telah mendaftar di LeleKita! Sebelum mulai memesan, silakan klik tautan verifikasi yang baru saja kami kirimkan ke email Anda.
                </p>
            </div>

            {status === 'verification-link-sent' && (
                <div className="mb-4 p-3 rounded-xl bg-[#8DBF6A]/20 border border-[#8DBF6A]/40 text-xs font-bold text-[#2F6B4F]">
                    Tautan verifikasi baru telah berhasil dikirimkan ke alamat email Anda.
                </div>
            )}

            <form onSubmit={submit} className="space-y-4">
                <div>
                    <PrimaryButton
                        className="w-full !py-3 text-xs tracking-wider"
                        disabled={processing}
                    >
                        {processing ? 'Mengirim Ulang...' : 'Kirim Ulang Email Verifikasi'}
                    </PrimaryButton>
                </div>

                <div className="pt-2 text-center">
                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="text-xs font-bold text-[#EE7358] hover:text-[#d95d43] transition-colors"
                    >
                        Keluar dari Akun
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
