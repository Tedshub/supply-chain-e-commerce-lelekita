import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Transition } from '@headlessui/react';
import { useForm } from '@inertiajs/react';
import { FormEventHandler, useRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function UpdatePasswordForm({
    className = '',
    onStatusModal,
}: {
    className?: string;
    onStatusModal?: (type: 'success' | 'error', title: string, message: string) => void;
}) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);
    const [tampilPasswordSaatIni, setTampilPasswordSaatIni] = useState(false);
    const [tampilPasswordBaru, setTampilPasswordBaru] = useState(false);
    const [tampilKonfirmasiPassword, setTampilKonfirmasiPassword] = useState(false);

    const {
        data,
        setData,
        errors,
        put,
        reset,
        processing,
        recentlySuccessful,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword: FormEventHandler = (e) => {
        e.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onStatusModal?.(
                    'success',
                    'Kata Sandi Berhasil Diperbarui',
                    'Kata sandi akun Anda telah berhasil diubah. Gunakan kata sandi baru saat masuk berikutnya.'
                );
            },
            onError: (err) => {
                if (err.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }

                if (err.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }

                const pesanError = Object.values(err)[0];
                onStatusModal?.(
                    'error',
                    'Gagal Memperbarui Kata Sandi',
                    pesanError || 'Terjadi kesalahan saat mengubah kata sandi. Pastikan kata sandi saat ini benar dan kata sandi baru sesuai.'
                );
            },
        });
    };

    return (
        <section className={className}>
            <header>
                <h2 className="text-lg font-medium text-gray-900">
                    Perbarui Kata Sandi
                </h2>

                <p className="mt-1 text-sm text-gray-600">
                    Pastikan akun Anda menggunakan kata sandi yang panjang dan acak agar tetap aman.
                </p>
            </header>

            <form onSubmit={updatePassword} className="mt-6 space-y-6">
                <div>
                    <InputLabel
                        htmlFor="current_password"
                        value="Kata Sandi Saat Ini"
                    />

                    <div className="relative mt-1">
                        <TextInput
                            id="current_password"
                            ref={currentPasswordInput}
                            value={data.current_password}
                            onChange={(e) =>
                                setData('current_password', e.target.value)
                            }
                            type={tampilPasswordSaatIni ? 'text' : 'password'}
                            className="block w-full pr-10"
                            autoComplete="current-password"
                        />
                        <button
                            type="button"
                            onClick={() => setTampilPasswordSaatIni(!tampilPasswordSaatIni)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#17302B] transition-colors focus:outline-none cursor-pointer"
                            aria-label={tampilPasswordSaatIni ? 'Sembunyikan kata sandi saat ini' : 'Tampilkan kata sandi saat ini'}
                        >
                            {tampilPasswordSaatIni ? (
                                <EyeOff className="w-4 h-4" />
                            ) : (
                                <Eye className="w-4 h-4" />
                            )}
                        </button>
                    </div>

                    <InputError
                        message={errors.current_password}
                        className="mt-2"
                    />
                </div>

                <div>
                    <InputLabel htmlFor="password" value="Kata Sandi Baru" />

                    <div className="relative mt-1">
                        <TextInput
                            id="password"
                            ref={passwordInput}
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            type={tampilPasswordBaru ? 'text' : 'password'}
                            className="block w-full pr-10"
                            autoComplete="new-password"
                        />
                        <button
                            type="button"
                            onClick={() => setTampilPasswordBaru(!tampilPasswordBaru)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#17302B] transition-colors focus:outline-none cursor-pointer"
                            aria-label={tampilPasswordBaru ? 'Sembunyikan kata sandi baru' : 'Tampilkan kata sandi baru'}
                        >
                            {tampilPasswordBaru ? (
                                <EyeOff className="w-4 h-4" />
                            ) : (
                                <Eye className="w-4 h-4" />
                            )}
                        </button>
                    </div>

                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div>
                    <InputLabel
                        htmlFor="password_confirmation"
                        value="Konfirmasi Kata Sandi"
                    />

                    <div className="relative mt-1">
                        <TextInput
                            id="password_confirmation"
                            value={data.password_confirmation}
                            onChange={(e) =>
                                setData('password_confirmation', e.target.value)
                            }
                            type={tampilKonfirmasiPassword ? 'text' : 'password'}
                            className="block w-full pr-10"
                            autoComplete="new-password"
                        />
                        <button
                            type="button"
                            onClick={() => setTampilKonfirmasiPassword(!tampilKonfirmasiPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#17302B] transition-colors focus:outline-none cursor-pointer"
                            aria-label={tampilKonfirmasiPassword ? 'Sembunyikan konfirmasi kata sandi' : 'Tampilkan konfirmasi kata sandi'}
                        >
                            {tampilKonfirmasiPassword ? (
                                <EyeOff className="w-4 h-4" />
                            ) : (
                                <Eye className="w-4 h-4" />
                            )}
                        </button>
                    </div>

                    <InputError
                        message={errors.password_confirmation}
                        className="mt-2"
                    />
                </div>

                <div className="flex items-center gap-4">
                    <PrimaryButton disabled={processing}>Simpan</PrimaryButton>

                    <Transition
                        show={recentlySuccessful}
                        enter="transition ease-in-out"
                        enterFrom="opacity-0"
                        leave="transition ease-in-out"
                        leaveTo="opacity-0"
                    >
                        <p className="text-sm text-gray-600">
                            Tersimpan.
                        </p>
                    </Transition>
                </div>
            </form>
        </section>
    );
}
