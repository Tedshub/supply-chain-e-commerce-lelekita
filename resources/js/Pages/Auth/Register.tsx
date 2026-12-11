import { useState, useEffect } from 'react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import PetaLeaflet from '@/Components/PetaLeaflet';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { ShoppingBag, Network, MapPin, Navigation, Clock, Phone, Building2, Eye, EyeOff } from 'lucide-react';
import AOS from 'aos';

const DEFAULT_LATITUDE = -6.995549;
const DEFAULT_LONGITUDE = 110.373614;

interface Props {
    initialRole?: 'pembeli' | 'admin_rw';
}

export default function Register({ initialRole = 'pembeli' }: Props) {
    const [roleDipilih, setRoleDipilih] = useState<'pembeli' | 'admin_rw'>(initialRole);
    const [pesanGps, setPesanGps] = useState<string>('');
    const [sedangDeteksiGps, setSedangDeteksiGps] = useState<boolean>(false);
    const [tampilPassword, setTampilPassword] = useState(false);
    const [tampilKonfirmasiPassword, setTampilKonfirmasiPassword] = useState(false);

    useEffect(() => {
        AOS.refresh();
    }, []);

    const { data, setData, post, processing, errors, reset } = useForm({
        tipe_akun: initialRole,
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        no_hp: '',
        alamat: '',
        // Field khusus Pengelola RW
        nama_rw: '',
        alamat_rw: '',
        jam_buka: '08:00',
        jam_tutup: '17:00',
        latitude: (initialRole === 'admin_rw' ? DEFAULT_LATITUDE : '') as string | number,
        longitude: (initialRole === 'admin_rw' ? DEFAULT_LONGITUDE : '') as string | number,
    });

    const activeLatitude = Number(data.latitude) || DEFAULT_LATITUDE;
    const activeLongitude = Number(data.longitude) || DEFAULT_LONGITUDE;

    const gantiTipeAkun = (tipe: 'pembeli' | 'admin_rw') => {
        setRoleDipilih(tipe);
        setData((prev) => ({
            ...prev,
            tipe_akun: tipe,
            latitude: tipe === 'admin_rw' ? (prev.latitude || DEFAULT_LATITUDE) : prev.latitude,
            longitude: tipe === 'admin_rw' ? (prev.longitude || DEFAULT_LONGITUDE) : prev.longitude,
        }));
        setTimeout(() => AOS.refresh(), 100);
    };

    const deteksiLokasiKolam = () => {
        if (!navigator.geolocation) {
            setPesanGps('Browser Anda tidak mendukung deteksi lokasi otomatis.');
            return;
        }

        setSedangDeteksiGps(true);
        setPesanGps('Mendeteksi koordinat kolam RW...');

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = Number(pos.coords.latitude.toFixed(7));
                const lng = Number(pos.coords.longitude.toFixed(7));
                setData((prev) => ({
                    ...prev,
                    latitude: lat,
                    longitude: lng,
                }));
                setPesanGps(`Lokasi GPS terdeteksi: ${lat}, ${lng}`);
                setSedangDeteksiGps(false);
            },
            () => {
                setPesanGps('Izin GPS tidak diberikan. Silakan sentuh/klik pada peta untuk menentukan titik lokasi.');
                setSedangDeteksiGps(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        // Dinonaktifkan: pendaftaran akun dilakukan melalui panel Superadmin
        // post(route('register'), {
        //     onFinish: () => reset('password', 'password_confirmation'),
        // });
    };

    return (
        <GuestLayout>
            <Head title={roleDipilih === 'admin_rw' ? 'Daftar Pengelola RW - LeleKita' : 'Daftar Pembeli - LeleKita'} />

            {/* Segmented Switcher Menu for Roles */}
            <div className="flex p-1 bg-[#F6F2EA] rounded-2xl mb-6 border border-[#17302B]/10" data-aos="fade-up">
                <button
                    type="button"
                    onClick={() => gantiTipeAkun('pembeli')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all ${
                        roleDipilih === 'pembeli'
                            ? 'bg-white text-[#17302B] shadow-sm'
                            : 'text-[#17302B]/60 hover:text-[#17302B]'
                    }`}
                >
                    <ShoppingBag className="w-4 h-4 text-[#EE7358]" />
                    <span>Daftar Pembeli</span>
                </button>
                <button
                    type="button"
                    onClick={() => gantiTipeAkun('admin_rw')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all ${
                        roleDipilih === 'admin_rw'
                            ? 'bg-[#2F6B4F] text-white shadow-sm'
                            : 'text-[#17302B]/60 hover:text-[#17302B]'
                    }`}
                >
                    <Network className="w-4 h-4" />
                    <span>Pengelola RW</span>
                </button>
            </div>

            {/* Header info per role */}
            <div className="mb-6" data-aos="fade-up" data-aos-delay="50">
                {roleDipilih === 'pembeli' ? (
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <ShoppingBag className="w-5 h-5 text-[#2F6B4F]" />
                            <h1 className="text-xl font-black text-[#17302B]">Daftar Akun Pembeli</h1>
                        </div>
                        <p className="text-xs text-[#17302B]/70">
                            Pesan lele konsumsi segar langsung dari kolam RW terdekat dengan penimbangan akurat.
                        </p>
                    </div>
                ) : (
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <Building2 className="w-5 h-5 text-[#2F6B4F]" />
                            <h1 className="text-xl font-black text-[#17302B]">Daftar Pengelola Kolam RW</h1>
                        </div>
                        <p className="text-xs text-[#17302B]/70">
                            Daftarkan kolam budidaya RW Anda ke jaringan LeleKita untuk mendistribusikan lele segar ke warga.
                        </p>
                    </div>
                )}
            </div>

            <form onSubmit={submit} className="space-y-4" data-aos="fade-up" data-aos-delay="100">
                <input type="hidden" name="tipe_akun" value={roleDipilih} />

                {/* Bagian 1: Data Pengguna / Pengelola */}
                <div className="space-y-3.5">
                    {roleDipilih === 'admin_rw' && (
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#2F6B4F] pb-1 border-b border-[#17302B]/10">
                            1. Identitas Pengelola Kolam
                        </div>
                    )}

                    <div>
                        <InputLabel
                            htmlFor="name"
                            value={roleDipilih === 'admin_rw' ? 'Nama Lengkap Pengelola / Ketua RW' : 'Nama Lengkap'}
                        />
                        <TextInput
                            id="name"
                            name="name"
                            value={data.name}
                            className="block w-full"
                            autoComplete="name"
                            placeholder={roleDipilih === 'admin_rw' ? 'Contoh: H. Suparman' : 'Contoh: Budi Santoso'}
                            isFocused={true}
                            onChange={(e) => setData('name', e.target.value)}
                            required
                        />
                        <InputError message={errors.name} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="email" value="Alamat Email Akun" />
                        <TextInput
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            className="block w-full"
                            autoComplete="username"
                            placeholder={roleDipilih === 'admin_rw' ? 'admin.rw@lelekita.id' : 'budi@gmail.com'}
                            onChange={(e) => setData('email', e.target.value)}
                            required
                        />
                        <InputError message={errors.email} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel
                            htmlFor="no_hp"
                            value={roleDipilih === 'admin_rw' ? 'Nomor WhatsApp / HP RW (Wajib)' : 'Nomor WhatsApp / HP (Opsional)'}
                        />
                        <div className="relative">
                            <TextInput
                                id="no_hp"
                                type="text"
                                name="no_hp"
                                value={data.no_hp}
                                className="block w-full pl-9"
                                placeholder="081234567890"
                                onChange={(e) => setData('no_hp', e.target.value)}
                                required={roleDipilih === 'admin_rw'}
                            />
                            <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
                        </div>
                        <InputError message={errors.no_hp} className="mt-1" />
                    </div>

                    {roleDipilih === 'pembeli' && (
                        <div>
                            <InputLabel htmlFor="alamat" value="Alamat Lengkap / Patokan Rumah (Opsional)" />
                            <TextInput
                                id="alamat"
                                type="text"
                                name="alamat"
                                value={data.alamat}
                                className="block w-full"
                                placeholder="Contoh: Jl. Tebet Raya No. 12"
                                onChange={(e) => setData('alamat', e.target.value)}
                            />
                            <InputError message={errors.alamat} className="mt-1" />
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <InputLabel htmlFor="password" value="Kata Sandi" />
                            <div className="relative">
                                <TextInput
                                    id="password"
                                    type={tampilPassword ? 'text' : 'password'}
                                    name="password"
                                    value={data.password}
                                    className="block w-full pr-10"
                                    autoComplete="new-password"
                                    placeholder="Min. 8 karakter"
                                    onChange={(e) => setData('password', e.target.value)}
                                    required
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
                            <InputError message={errors.password} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="password_confirmation" value="Ulangi Kata Sandi" />
                            <div className="relative">
                                <TextInput
                                    id="password_confirmation"
                                    type={tampilKonfirmasiPassword ? 'text' : 'password'}
                                    name="password_confirmation"
                                    value={data.password_confirmation}
                                    className="block w-full pr-10"
                                    autoComplete="new-password"
                                    placeholder="Ulangi kata sandi"
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setTampilKonfirmasiPassword(!tampilKonfirmasiPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#17302B] transition-colors focus:outline-none cursor-pointer"
                                    aria-label={tampilKonfirmasiPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                                >
                                    {tampilKonfirmasiPassword ? (
                                        <EyeOff className="w-4 h-4" />
                                    ) : (
                                        <Eye className="w-4 h-4" />
                                    )}
                                </button>
                            </div>
                            <InputError message={errors.password_confirmation} className="mt-1" />
                        </div>
                    </div>
                </div>

                {/* Bagian 2: Khusus Pengelola Kolam RW */}
                {roleDipilih === 'admin_rw' && (
                    <div className="pt-3 space-y-3.5 border-t border-[#17302B]/10">
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#2F6B4F] pb-1 border-b border-[#17302B]/10">
                            2. Data Kolam & Titik Pengambilan Lele
                        </div>

                        <div>
                            <InputLabel htmlFor="nama_rw" value="Nama RW / Kolam Warga" />
                            <TextInput
                                id="nama_rw"
                                type="text"
                                name="nama_rw"
                                value={data.nama_rw}
                                className="block w-full"
                                placeholder="Contoh: RW 05 Sukajaya"
                                onChange={(e) => setData('nama_rw', e.target.value)}
                                required
                            />
                            <InputError message={errors.nama_rw} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="alamat_rw" value="Alamat Titik Kolam / Pengambilan" />
                            <TextInput
                                id="alamat_rw"
                                type="text"
                                name="alamat_rw"
                                value={data.alamat_rw}
                                className="block w-full"
                                placeholder="Contoh: Pos RW 05, Jl. Cempaka Putih No. 10"
                                onChange={(e) => setData('alamat_rw', e.target.value)}
                                required
                            />
                            <InputError message={errors.alamat_rw} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="jam_buka" value="Jam Operasional Pengambilan" />
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label htmlFor="jam_buka" className="block text-[11px] font-semibold text-stone-500 mb-1">
                                        Jam Buka
                                    </label>
                                    <div className="relative">
                                        <TextInput
                                            id="jam_buka"
                                            type="time"
                                            name="jam_buka"
                                            value={data.jam_buka}
                                            className="block w-full pl-9 font-mono font-bold"
                                            onChange={(e) => setData('jam_buka', e.target.value)}
                                        />
                                        <Clock className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
                                    </div>
                                    <InputError message={(errors as any).jam_buka} className="mt-1" />
                                </div>
                                <div>
                                    <label htmlFor="jam_tutup" className="block text-[11px] font-semibold text-stone-500 mb-1">
                                        Jam Tutup
                                    </label>
                                    <div className="relative">
                                        <TextInput
                                            id="jam_tutup"
                                            type="time"
                                            name="jam_tutup"
                                            value={data.jam_tutup}
                                            className="block w-full pl-9 font-mono font-bold"
                                            onChange={(e) => setData('jam_tutup', e.target.value)}
                                        />
                                        <Clock className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
                                    </div>
                                    <InputError message={(errors as any).jam_tutup} className="mt-1" />
                                </div>
                            </div>
                            <p className="text-[10px] text-stone-500 mt-1.5">
                                Tentukan jam buka dan jam tutup pengambilan lele oleh pembeli.
                            </p>
                        </div>

                        {/* Peta Interaktif Titik Kolam RW */}
                        <div className="p-3.5 rounded-2xl bg-[#F6F2EA]/80 border border-[#17302B]/10 space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[#17302B] flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5 text-[#2F6B4F]" />
                                    <span>Titik Lokasi Kolam di Peta Satelit</span>
                                </span>
                                <button
                                    type="button"
                                    onClick={deteksiLokasiKolam}
                                    disabled={sedangDeteksiGps}
                                    className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#8DBF6A]/20 text-[#2F6B4F] hover:bg-[#8DBF6A]/30 transition-colors disabled:opacity-50 cursor-pointer"
                                >
                                    <Navigation className="w-3 h-3" />
                                    <span>{sedangDeteksiGps ? 'Mendeteksi...' : 'Ambil GPS Saat Ini'}</span>
                                </button>
                            </div>

                            {pesanGps && (
                                <p className="text-[11px] text-[#2F6B4F] font-semibold">{pesanGps}</p>
                            )}

                            <PetaLeaflet
                                center={[activeLatitude, activeLongitude]}
                                zoom={17}
                                allowPickLocation={true}
                                onPilihTitik={(lat, lng) => {
                                    setData((prev) => ({
                                        ...prev,
                                        latitude: lat,
                                        longitude: lng,
                                    }));
                                    setPesanGps(`Titik dipilih dari peta: ${lat}, ${lng}`);
                                }}
                                markers={[
                                    {
                                        id: 'titik-kolam-rw',
                                        latitude: activeLatitude,
                                        longitude: activeLongitude,
                                        title: data.nama_rw || 'Titik Kolam RW',
                                        badge: 'Titik Kolam',
                                        isUser: false,
                                    },
                                ]}
                                className="h-60 sm:h-72 w-full rounded-2xl border border-[#17302B]/15 shadow-inner"
                            />

                            <div className="flex items-center justify-between text-[11px] text-stone-600 px-0.5">
                                <div className="flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] bg-white px-2.5 py-1 rounded-lg border border-[#17302B]/10 shadow-xs">
                                    <span className="font-sans font-bold text-[#2F6B4F]">Koordinat:</span>
                                    <span className="font-semibold text-[#17302B]">{activeLatitude.toFixed(6)}, {activeLongitude.toFixed(6)}</span>
                                </div>
                                <span className="text-[10px] text-stone-500 italic hidden sm:inline">
                                    Sentuh peta untuk memilih titik
                                </span>
                            </div>

                            <InputError message={errors.latitude} className="mt-1" />
                            <InputError message={errors.longitude} className="mt-1" />

                            <p className="text-[10px] text-stone-500">
                                Koordinat dipakai oleh algoritma jarak otomatis untuk mencocokkan pembeli terdekat dengan kolam RW Anda.
                            </p>
                        </div>
                    </div>
                )}

                <div className="pt-2">
                    <PrimaryButton
                        className="w-full !py-3 text-xs tracking-wider"
                        disabled={processing}
                    >
                        {processing
                            ? 'Mendaftarkan Akun...'
                            : roleDipilih === 'admin_rw'
                            ? 'Daftar Sebagai Pengelola RW'
                            : 'Daftar Sebagai Pembeli'}
                    </PrimaryButton>
                </div>
            </form>

            {/* Quick role switcher footer note */}
            <div className="mt-6 pt-4 border-t border-[#17302B]/10 text-center text-xs text-[#17302B]/70" data-aos="fade-up" data-aos-delay="150">
                {roleDipilih === 'pembeli' ? (
                    <p>
                        Ingin mendaftarkan kolam budidaya RW Anda?{' '}
                        <button
                            type="button"
                            onClick={() => gantiTipeAkun('admin_rw')}
                            className="font-bold text-[#EE7358] hover:text-[#d95d43] underline transition-colors"
                        >
                            Daftar Sebagai Pengelola RW di Sini →
                        </button>
                    </p>
                ) : (
                    <p>
                        Hanya ingin berbelanja lele segar konsumsi?{' '}
                        <button
                            type="button"
                            onClick={() => gantiTipeAkun('pembeli')}
                            className="font-bold text-[#2F6B4F] hover:text-[#17302B] underline transition-colors"
                        >
                            Daftar Sebagai Pembeli di Sini →
                        </button>
                    </p>
                )}
            </div>

            {/* Link to Login */}
            <div className="mt-3 text-center text-xs text-[#17302B]/70" data-aos="fade-up" data-aos-delay="200">
                Sudah memiliki akun LeleKita?{' '}
                <Link
                    href={route('login')}
                    className="font-bold text-[#2F6B4F] hover:text-[#17302B] underline transition-colors"
                >
                    Masuk ke Akun
                </Link>
            </div>
        </GuestLayout>
    );
}
