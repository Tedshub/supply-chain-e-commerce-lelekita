import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Modal from '@/Components/Modal';
import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';
import { User, ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';

interface StatusModalState {
    show: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
}

export default function Edit({
    mustVerifyEmail,
    status,
}: PageProps<{ mustVerifyEmail: boolean; status?: string }>) {
    const [statusModal, setStatusModal] = useState<StatusModalState>({
        show: false,
        type: 'success',
        title: '',
        message: '',
    });

    const tampilkanModalStatus = (
        type: 'success' | 'error',
        title: string,
        message: string
    ) => {
        setStatusModal({
            show: true,
            type,
            title,
            message,
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EE7358]">
                            <User className="w-3.5 h-3.5" />
                            <span>Pengaturan Akun</span>
                        </div>
                        <h1 className="text-2xl font-black text-[#17302B] mt-1">
                            Edit Profil Pengguna
                        </h1>
                    </div>
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2F6B4F] hover:text-[#17302B] transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kembali ke Beranda</span>
                    </Link>
                </div>
            }
        >
            <Head title="Edit Profil — LeleKita" />

            <div className="py-8 sm:py-12">
                <div className="mx-auto max-w-5xl space-y-8 px-4 sm:px-6 lg:px-8">
                    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm">
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                            className="max-w-2xl"
                            onStatusModal={tampilkanModalStatus}
                        />
                    </div>

                    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#17302B]/10 shadow-sm">
                        <UpdatePasswordForm
                            className="max-w-2xl"
                            onStatusModal={tampilkanModalStatus}
                        />
                    </div>

                    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-rose-200/80 shadow-sm">
                        <DeleteUserForm className="max-w-2xl" />
                    </div>
                </div>
            </div>

            <Modal
                show={statusModal.show}
                maxWidth="md"
                onClose={() =>
                    setStatusModal((prev) => ({ ...prev, show: false }))
                }
            >
                <div className="p-6 sm:p-7 text-center space-y-4">
                    <div
                        className={`mx-auto w-14 h-14 rounded-2xl flex items-center justify-center ${
                            statusModal.type === 'success'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-rose-100 text-rose-600'
                        }`}
                    >
                        {statusModal.type === 'success' ? (
                            <CheckCircle2 className="w-8 h-8" />
                        ) : (
                            <XCircle className="w-8 h-8" />
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <h3 className="text-lg font-black text-[#17302B]">
                            {statusModal.title}
                        </h3>
                        <p className="text-sm text-stone-600 leading-relaxed">
                            {statusModal.message}
                        </p>
                    </div>

                    <div className="pt-2">
                        <button
                            type="button"
                            onClick={() =>
                                setStatusModal((prev) => ({
                                    ...prev,
                                    show: false,
                                }))
                            }
                            className={`w-full py-2.5 px-5 rounded-full text-xs font-bold text-white shadow-sm transition-all active:scale-95 cursor-pointer ${
                                statusModal.type === 'success'
                                    ? 'bg-[#2F6B4F] hover:bg-[#17302B]'
                                    : 'bg-rose-600 hover:bg-rose-700'
                            }`}
                        >
                            Mengerti
                        </button>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
