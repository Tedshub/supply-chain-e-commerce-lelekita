import { useEffect, useRef, useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import SuperadminLayout from '@/Layouts/SuperadminLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import PetaLeaflet from '@/Components/PetaLeaflet';
import { PageProps } from '@/types';
import {
    UserCog,
    Plus,
    Search,
    KeyRound,
    Trash2,
    X,
    Eye,
    EyeOff,
    ShoppingBag,
    Network,
    ShieldCheck,
    MapPin,
    Navigation,
    Clock,
    Phone,
    Building2,
    AlertTriangle,
} from 'lucide-react';

const DEFAULT_LATITUDE = -6.995549;
const DEFAULT_LONGITUDE = 110.373614;

type RoleValue = 'user' | 'admin' | 'superadmin';

interface UserItem {
    id: number;
    name: string;
    email: string;
    role: RoleValue;
    role_label: string;
    no_hp: string | null;
    alamat: string | null;
    rw: { id: number; nama: string } | null;
    created_at: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    users: {
        data: UserItem[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
        from: number | null;
        to: number | null;
        total: number;
    };
    filters: {
        search: string;
    };
}

export default function UserIndex({ users, filters }: Props) {
    const { auth } = usePage<PageProps>().props;
    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const isFirstRender = useRef(true);

    // Modal states
    const [tampilModalTambah, setTampilModalTambah] = useState(false);
    const [userUbahPassword, setUserUbahPassword] = useState<UserItem | null>(null);
    const [userHapus, setUserHapus] = useState<UserItem | null>(null);

    // Visibility password states
    const [tampilPasswordTambah, setTampilPasswordTambah] = useState(false);
    const [tampilKonfirmasiTambah, setTampilKonfirmasiTambah] = useState(false);
    const [tampilPasswordBaru, setTampilPasswordBaru] = useState(false);
    const [tampilKonfirmasiBaru, setTampilKonfirmasiBaru] = useState(false);

    // GPS states untuk tambah Admin RW
    const [pesanGps, setPesanGps] = useState('');
    const [sedangDeteksiGps, setSedangDeteksiGps] = useState(false);

    const formTambah = useForm({
        role: 'user' as RoleValue,
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        no_hp: '',
        alamat: '',
        // Khusus role admin (Pengelola RW)
        nama_rw: '',
        alamat_rw: '',
        jam_buka: '08:00',
        jam_tutup: '17:00',
        latitude: DEFAULT_LATITUDE as number | string,
        longitude: DEFAULT_LONGITUDE as number | string,
    });

    const formPassword = useForm({
        password: '',
        password_confirmation: '',
    });

    const formHapus = useForm({});

    // Debounced search by name or email
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                route('superadmin.users.index'),
                { search: searchQuery || undefined },
                { preserveState: true, replace: true, preserveScroll: true }
            );
        }, 350);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    const handleResetSearch = () => {
        setSearchQuery('');
    };

    const handleBukaTambah = () => {
        formTambah.reset();
        formTambah.clearErrors();
        setPesanGps('');
        setTampilPasswordTambah(false);
        setTampilKonfirmasiTambah(false);
        setTampilModalTambah(true);
    };

    const handlePilihRole = (role: RoleValue) => {
        formTambah.setData((prev) => ({
            ...prev,
            role,
            latitude: role === 'admin' ? prev.latitude || DEFAULT_LATITUDE : prev.latitude,
            longitude: role === 'admin' ? prev.longitude || DEFAULT_LONGITUDE : prev.longitude,
        }));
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
                formTambah.setData((prev) => ({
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

    const handleSubmitTambah = (e: React.FormEvent) => {
        e.preventDefault();
        formTambah.post(route('superadmin.users.store'), {
            preserveScroll: true,
            onSuccess: () => {
                setTampilModalTambah(false);
                formTambah.reset();
                setPesanGps('');
            },
        });
    };

    const handleBukaUbahPassword = (user: UserItem) => {
        formPassword.reset();
        formPassword.clearErrors();
        setTampilPasswordBaru(false);
        setTampilKonfirmasiBaru(false);
        setUserUbahPassword(user);
    };

    const handleSubmitUbahPassword = (e: React.FormEvent) => {
        e.preventDefault();
        if (!userUbahPassword) return;

        formPassword.patch(route('superadmin.users.update_password', userUbahPassword.id), {
            preserveScroll: true,
            onSuccess: () => {
                setUserUbahPassword(null);
                formPassword.reset();
            },
        });
    };

    const handleKonfirmasiHapus = () => {
        if (!userHapus) return;

        formHapus.delete(route('superadmin.users.destroy', userHapus.id), {
            preserveScroll: true,
            onSuccess: () => {
                setUserHapus(null);
            },
            onFinish: () => {
                setUserHapus(null);
            },
        });
    };

    const renderRoleBadge = (user: UserItem) => {
        if (user.role === 'superadmin') {
            return (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#EE7358]/15 text-[#EE7358] border border-[#EE7358]/30">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Superadmin</span>
                </span>
            );
        }

        if (user.role === 'admin') {
            return (
                <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#2F6B4F]/15 text-[#2F6B4F] border border-[#2F6B4F]/30">
                        <Network className="w-3.5 h-3.5" />
                        <span>Admin RW</span>
                    </span>
                    {user.rw && (
                        <span className="text-[11px] font-semibold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-full">
                            {user.rw.nama}
                        </span>
                    )}
                </div>
            );
        }

        return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-200">
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Pembeli</span>
            </span>
        );
    };

    const activeLatitude = Number(formTambah.data.latitude) || DEFAULT_LATITUDE;
    const activeLongitude = Number(formTambah.data.longitude) || DEFAULT_LONGITUDE;

    return (
        <SuperadminLayout>
            <Head title="Kelola User - Superadmin" />

            <div className="space-y-6 max-w-6xl">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <UserCog className="w-6 h-6 text-[#2F6B4F]" />
                            <h1 className="text-2xl font-black text-[#17302B]">Manajemen User</h1>
                        </div>
                        <p className="text-sm text-[#17302B]/70 mt-1">
                            Lihat seluruh akun terdaftar, kelola kata sandi, hapus akun, atau tambah user baru.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleBukaTambah}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2F6B4F] text-white text-xs font-bold hover:bg-[#17302B] transition-all shadow-sm cursor-pointer shrink-0"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Tambah User</span>
                    </button>
                </div>

                {/* Search Bar */}
                <div className="bg-white p-4 rounded-2xl border border-[#17302B]/10 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-md">
                        <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari user berdasarkan nama atau email..."
                            className="w-full rounded-xl border border-[#17302B]/15 pl-10 pr-9 py-2 text-xs text-[#17302B] placeholder:text-stone-400 focus:border-[#2F6B4F] focus:ring-2 focus:ring-[#2F6B4F]/20 transition-all"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={handleResetSearch}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700 rounded-full cursor-pointer"
                                title="Hapus pencarian"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>
                    <div className="text-xs text-stone-500 font-medium">
                        Total terdaftar: <span className="font-bold text-[#17302B]">{users.total}</span> akun
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white rounded-2xl border border-[#17302B]/10 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-[#F6F2EA] text-[#17302B]/70 uppercase font-black tracking-wider text-[10px] border-b border-[#17302B]/10">
                                <tr>
                                    <th className="py-3.5 px-4">Nama & Email</th>
                                    <th className="py-3.5 px-4">Role</th>
                                    <th className="py-3.5 px-4">Kontak & Alamat</th>
                                    <th className="py-3.5 px-4">Terdaftar</th>
                                    <th className="py-3.5 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#17302B]/5">
                                {users.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-10 text-center text-stone-400">
                                            {filters.search
                                                ? `Tidak ada user yang cocok dengan pencarian "${filters.search}".`
                                                : 'Belum ada user terdaftar.'}
                                        </td>
                                    </tr>
                                ) : (
                                    users.data.map((item) => {
                                        const isCurrentUser = item.id === auth.user?.id;
                                        return (
                                            <tr key={item.id} className="hover:bg-[#F6F2EA]/40 transition-colors">
                                                <td className="py-3.5 px-4">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-bold text-[#17302B] text-sm">
                                                            {item.name}
                                                        </span>
                                                        {isCurrentUser && (
                                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                                                                Anda
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="text-stone-500 text-xs mt-0.5">{item.email}</div>
                                                </td>
                                                <td className="py-3.5 px-4">{renderRoleBadge(item)}</td>
                                                <td className="py-3.5 px-4 max-w-xs">
                                                    <div className="text-stone-700 font-medium">
                                                        {item.no_hp || <span className="text-stone-400 italic">-</span>}
                                                    </div>
                                                    {item.alamat && (
                                                        <div className="text-stone-500 text-[11px] truncate mt-0.5" title={item.alamat}>
                                                            {item.alamat}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="py-3.5 px-4 text-stone-500 whitespace-nowrap">
                                                    {item.created_at}
                                                </td>
                                                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleBukaUbahPassword(item)}
                                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-stone-600 hover:text-[#2F6B4F] hover:bg-[#2F6B4F]/10 font-semibold transition-colors cursor-pointer"
                                                            title="Ubah Password"
                                                        >
                                                            <KeyRound className="w-3.5 h-3.5" />
                                                            <span className="hidden sm:inline">Password</span>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setUserHapus(item)}
                                                            disabled={isCurrentUser}
                                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 font-semibold transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                                            title={isCurrentUser ? 'Tidak dapat menghapus akun sendiri' : 'Hapus Akun'}
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                            <span className="hidden sm:inline">Hapus</span>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {users.last_page > 1 && (
                        <div className="px-4 py-3.5 bg-[#F6F2EA]/50 border-t border-[#17302B]/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div className="text-xs text-stone-600">
                                Menampilkan <span className="font-bold text-[#17302B]">{users.from ?? 0}</span> -{' '}
                                <span className="font-bold text-[#17302B]">{users.to ?? 0}</span> dari{' '}
                                <span className="font-bold text-[#17302B]">{users.total}</span> user
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                                {users.links.map((link, idx) => {
                                    const label = link.label
                                        .replace('&laquo; Previous', 'Sebelumnya')
                                        .replace('Next &raquo;', 'Berikutnya');

                                    if (!link.url) {
                                        return (
                                            <span
                                                key={idx}
                                                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-stone-400 bg-white border border-stone-200/70 cursor-not-allowed"
                                            >
                                                {label}
                                            </span>
                                        );
                                    }

                                    return (
                                        <Link
                                            key={idx}
                                            href={link.url}
                                            preserveState
                                            preserveScroll
                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                                link.active
                                                    ? 'bg-[#2F6B4F] text-white shadow-xs'
                                                    : 'bg-white text-[#17302B] border border-[#17302B]/15 hover:bg-[#F6F2EA]'
                                            }`}
                                        >
                                            {label}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL 1: Tambah User Baru (Sama seperti Registrasi + Pilihan Role) */}
            {tampilModalTambah && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
                    <div className="bg-white rounded-3xl w-full max-w-xl my-8 p-6 sm:p-7 border border-[#17302B]/10 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between pb-3 border-b border-[#17302B]/10 sticky top-0 bg-white z-10">
                            <div>
                                <h3 className="text-lg font-black text-[#17302B]">Tambah User Baru</h3>
                                <p className="text-xs text-stone-500">
                                    Pilih role akun dan lengkapi data pendaftaran user.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setTampilModalTambah(false)}
                                className="p-1.5 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-100 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitTambah} className="space-y-4">
                            {/* Pilihan Role */}
                            <div>
                                <InputLabel value="Pilih Role Akun" />
                                <div className="grid grid-cols-3 gap-2 p-1 bg-[#F6F2EA] rounded-2xl border border-[#17302B]/10 mt-1">
                                    <button
                                        type="button"
                                        onClick={() => handlePilihRole('user')}
                                        className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                                            formTambah.data.role === 'user'
                                                ? 'bg-white text-[#17302B] shadow-sm'
                                                : 'text-[#17302B]/60 hover:text-[#17302B]'
                                        }`}
                                    >
                                        <ShoppingBag className="w-3.5 h-3.5 text-sky-600" />
                                        <span>Pembeli</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handlePilihRole('admin')}
                                        className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                                            formTambah.data.role === 'admin'
                                                ? 'bg-[#2F6B4F] text-white shadow-sm'
                                                : 'text-[#17302B]/60 hover:text-[#17302B]'
                                        }`}
                                    >
                                        <Network className="w-3.5 h-3.5" />
                                        <span>Admin RW</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handlePilihRole('superadmin')}
                                        className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                                            formTambah.data.role === 'superadmin'
                                                ? 'bg-[#EE7358] text-white shadow-sm'
                                                : 'text-[#17302B]/60 hover:text-[#17302B]'
                                        }`}
                                    >
                                        <ShieldCheck className="w-3.5 h-3.5" />
                                        <span>Superadmin</span>
                                    </button>
                                </div>
                                <InputError message={formTambah.errors.role} className="mt-1" />
                            </div>

                            {/* Bagian 1: Data Akun */}
                            <div className="space-y-3.5">
                                {formTambah.data.role === 'admin' && (
                                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#2F6B4F] pb-1 border-b border-[#17302B]/10 flex items-center gap-1.5">
                                        <Building2 className="w-3.5 h-3.5" />
                                        <span>1. Data Akun Penanggung Jawab RW</span>
                                    </div>
                                )}

                                <div>
                                    <InputLabel
                                        htmlFor="tambah_name"
                                        value={formTambah.data.role === 'admin' ? 'Nama Lengkap Pengurus RW' : 'Nama Lengkap'}
                                    />
                                    <TextInput
                                        id="tambah_name"
                                        type="text"
                                        value={formTambah.data.name}
                                        className="block w-full"
                                        placeholder={formTambah.data.role === 'admin' ? 'Contoh: Pak Ahmad' : 'Contoh: Budi Santoso'}
                                        onChange={(e) => formTambah.setData('name', e.target.value)}
                                        required
                                    />
                                    <InputError message={formTambah.errors.name} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="tambah_email" value="Alamat Email Akun" />
                                    <TextInput
                                        id="tambah_email"
                                        type="email"
                                        value={formTambah.data.email}
                                        className="block w-full"
                                        placeholder={formTambah.data.role === 'admin' ? 'admin.rw@lelekita.id' : 'budi@gmail.com'}
                                        onChange={(e) => formTambah.setData('email', e.target.value)}
                                        required
                                    />
                                    <InputError message={formTambah.errors.email} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="tambah_no_hp"
                                        value={formTambah.data.role === 'admin' ? 'Nomor WhatsApp / HP RW (Wajib)' : 'Nomor WhatsApp / HP (Opsional)'}
                                    />
                                    <div className="relative">
                                        <TextInput
                                            id="tambah_no_hp"
                                            type="text"
                                            value={formTambah.data.no_hp}
                                            className="block w-full pl-9"
                                            placeholder="081234567890"
                                            onChange={(e) => formTambah.setData('no_hp', e.target.value)}
                                            required={formTambah.data.role === 'admin'}
                                        />
                                        <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
                                    </div>
                                    <InputError message={formTambah.errors.no_hp} className="mt-1" />
                                </div>

                                {formTambah.data.role !== 'admin' && (
                                    <div>
                                        <InputLabel htmlFor="tambah_alamat" value="Alamat Lengkap / Patokan Rumah (Opsional)" />
                                        <TextInput
                                            id="tambah_alamat"
                                            type="text"
                                            value={formTambah.data.alamat}
                                            className="block w-full"
                                            placeholder="Contoh: Jl. Kembangarum No. 12"
                                            onChange={(e) => formTambah.setData('alamat', e.target.value)}
                                        />
                                        <InputError message={formTambah.errors.alamat} className="mt-1" />
                                    </div>
                                )}

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <InputLabel htmlFor="tambah_password" value="Kata Sandi" />
                                        <div className="relative">
                                            <TextInput
                                                id="tambah_password"
                                                type={tampilPasswordTambah ? 'text' : 'password'}
                                                value={formTambah.data.password}
                                                className="block w-full pr-10"
                                                placeholder="Min. 8 karakter"
                                                onChange={(e) => formTambah.setData('password', e.target.value)}
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setTampilPasswordTambah(!tampilPasswordTambah)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#17302B] cursor-pointer"
                                            >
                                                {tampilPasswordTambah ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </button>
                                        </div>
                                        <InputError message={formTambah.errors.password} className="mt-1" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="tambah_password_confirmation" value="Ulangi Kata Sandi" />
                                        <div className="relative">
                                            <TextInput
                                                id="tambah_password_confirmation"
                                                type={tampilKonfirmasiTambah ? 'text' : 'password'}
                                                value={formTambah.data.password_confirmation}
                                                className="block w-full pr-10"
                                                placeholder="Ulangi kata sandi"
                                                onChange={(e) => formTambah.setData('password_confirmation', e.target.value)}
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setTampilKonfirmasiTambah(!tampilKonfirmasiTambah)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#17302B] cursor-pointer"
                                            >
                                                {tampilKonfirmasiTambah ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </button>
                                        </div>
                                        <InputError message={formTambah.errors.password_confirmation} className="mt-1" />
                                    </div>
                                </div>
                            </div>

                            {/* Bagian 2: Khusus Role Admin RW */}
                            {formTambah.data.role === 'admin' && (
                                <div className="pt-3 space-y-3.5 border-t border-[#17302B]/10">
                                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#2F6B4F] pb-1 border-b border-[#17302B]/10">
                                        2. Data Kolam & Titik Pengambilan Lele
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="tambah_nama_rw" value="Nama RW / Kolam Warga" />
                                        <TextInput
                                            id="tambah_nama_rw"
                                            type="text"
                                            value={formTambah.data.nama_rw}
                                            className="block w-full"
                                            placeholder="Contoh: RW 05 Kembangarum"
                                            onChange={(e) => formTambah.setData('nama_rw', e.target.value)}
                                            required
                                        />
                                        <InputError message={formTambah.errors.nama_rw} className="mt-1" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="tambah_alamat_rw" value="Alamat Titik Kolam / Pengambilan" />
                                        <TextInput
                                            id="tambah_alamat_rw"
                                            type="text"
                                            value={formTambah.data.alamat_rw}
                                            className="block w-full"
                                            placeholder="Contoh: Pos RW 05, Jl. Cempaka Putih No. 10"
                                            onChange={(e) => formTambah.setData('alamat_rw', e.target.value)}
                                            required
                                        />
                                        <InputError message={formTambah.errors.alamat_rw} className="mt-1" />
                                    </div>

                                    <div>
                                        <InputLabel value="Jam Operasional Pengambilan" />
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label htmlFor="tambah_jam_buka" className="block text-[11px] font-semibold text-stone-500 mb-1">
                                                    Jam Buka
                                                </label>
                                                <div className="relative">
                                                    <TextInput
                                                        id="tambah_jam_buka"
                                                        type="time"
                                                        value={formTambah.data.jam_buka}
                                                        className="block w-full pl-9 font-mono font-bold"
                                                        onChange={(e) => formTambah.setData('jam_buka', e.target.value)}
                                                    />
                                                    <Clock className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
                                                </div>
                                                <InputError message={formTambah.errors.jam_buka} className="mt-1" />
                                            </div>
                                            <div>
                                                <label htmlFor="tambah_jam_tutup" className="block text-[11px] font-semibold text-stone-500 mb-1">
                                                    Jam Tutup
                                                </label>
                                                <div className="relative">
                                                    <TextInput
                                                        id="tambah_jam_tutup"
                                                        type="time"
                                                        value={formTambah.data.jam_tutup}
                                                        className="block w-full pl-9 font-mono font-bold"
                                                        onChange={(e) => formTambah.setData('jam_tutup', e.target.value)}
                                                    />
                                                    <Clock className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
                                                </div>
                                                <InputError message={formTambah.errors.jam_tutup} className="mt-1" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Peta Interaktif */}
                                    <div className="p-3.5 rounded-2xl bg-[#F6F2EA]/80 border border-[#17302B]/10 space-y-2.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-bold text-[#17302B] flex items-center gap-1.5">
                                                <MapPin className="w-3.5 h-3.5 text-[#2F6B4F]" />
                                                <span>Titik Lokasi Kolam di Peta</span>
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
                                                formTambah.setData((prev) => ({
                                                    ...prev,
                                                    latitude: lat,
                                                    longitude: lng,
                                                }));
                                                setPesanGps(`Titik dipilih dari peta: ${lat}, ${lng}`);
                                            }}
                                            markers={[
                                                {
                                                    id: 'titik-kolam-baru',
                                                    latitude: activeLatitude,
                                                    longitude: activeLongitude,
                                                    title: formTambah.data.nama_rw || 'Titik Kolam RW',
                                                    badge: 'Lokasi Kolam',
                                                    isUser: false,
                                                },
                                            ]}
                                            className="h-56 w-full rounded-2xl border border-[#17302B]/15 shadow-inner"
                                        />

                                        <div className="flex items-center justify-between text-[11px] text-stone-600 px-0.5">
                                            <div className="flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] bg-white px-2.5 py-1 rounded-lg border border-[#17302B]/10 shadow-xs">
                                                <span className="font-sans font-bold text-[#2F6B4F]">Koordinat:</span>
                                                <span className="font-semibold text-[#17302B]">
                                                    {activeLatitude.toFixed(6)}, {activeLongitude.toFixed(6)}
                                                </span>
                                            </div>
                                            <span className="text-[10px] text-stone-500 italic hidden sm:inline">
                                                Sentuh peta untuk memilih titik
                                            </span>
                                        </div>

                                        <InputError message={formTambah.errors.latitude} className="mt-1" />
                                        <InputError message={formTambah.errors.longitude} className="mt-1" />
                                    </div>
                                </div>
                            )}

                            <div className="pt-3 flex items-center justify-end gap-2 border-t border-stone-100">
                                <button
                                    type="button"
                                    onClick={() => setTampilModalTambah(false)}
                                    className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-600 text-xs font-bold hover:bg-stone-50 cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={formTambah.processing}
                                    className="px-5 py-2.5 rounded-xl bg-[#2F6B4F] text-white text-xs font-bold hover:bg-[#17302B] disabled:opacity-50 transition-colors cursor-pointer"
                                >
                                    {formTambah.processing ? 'Menyimpan...' : 'Simpan User Baru'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: Update Password User */}
            {userUbahPassword && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
                    <div className="bg-white rounded-3xl w-full max-w-md p-6 border border-[#17302B]/10 shadow-2xl space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-[#17302B]/10">
                            <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-xl bg-[#2F6B4F]/10 text-[#2F6B4F] flex items-center justify-center shrink-0">
                                    <KeyRound className="w-4 h-4" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-[#17302B]">Perbarui Kata Sandi</h3>
                                    <p className="text-[11px] text-stone-500 truncate max-w-[240px]">
                                        {userUbahPassword.name} ({userUbahPassword.email})
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setUserUbahPassword(null)}
                                className="p-1.5 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-100 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitUbahPassword} className="space-y-4">
                            <div>
                                <InputLabel htmlFor="edit_password" value="Kata Sandi Baru" />
                                <div className="relative">
                                    <TextInput
                                        id="edit_password"
                                        type={tampilPasswordBaru ? 'text' : 'password'}
                                        value={formPassword.data.password}
                                        className="block w-full pr-10"
                                        placeholder="Minimal 8 karakter"
                                        onChange={(e) => formPassword.setData('password', e.target.value)}
                                        required
                                        isFocused
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setTampilPasswordBaru(!tampilPasswordBaru)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#17302B] cursor-pointer"
                                    >
                                        {tampilPasswordBaru ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                                <InputError message={formPassword.errors.password} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="edit_password_confirmation" value="Konfirmasi Kata Sandi Baru" />
                                <div className="relative">
                                    <TextInput
                                        id="edit_password_confirmation"
                                        type={tampilKonfirmasiBaru ? 'text' : 'password'}
                                        value={formPassword.data.password_confirmation}
                                        className="block w-full pr-10"
                                        placeholder="Ulangi kata sandi baru"
                                        onChange={(e) => formPassword.setData('password_confirmation', e.target.value)}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setTampilKonfirmasiBaru(!tampilKonfirmasiBaru)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#17302B] cursor-pointer"
                                    >
                                        {tampilKonfirmasiBaru ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                                <InputError message={formPassword.errors.password_confirmation} className="mt-1" />
                            </div>

                            <div className="pt-3 flex items-center justify-end gap-2 border-t border-stone-100">
                                <button
                                    type="button"
                                    onClick={() => setUserUbahPassword(null)}
                                    className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 text-xs font-bold hover:bg-stone-50 cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={formPassword.processing}
                                    className="px-5 py-2 rounded-xl bg-[#2F6B4F] text-white text-xs font-bold hover:bg-[#17302B] disabled:opacity-50 transition-colors cursor-pointer"
                                >
                                    {formPassword.processing ? 'Menyimpan...' : 'Simpan Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 3: Konfirmasi Hapus Akun User */}
            {userHapus && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
                    <div className="bg-white rounded-3xl w-full max-w-md p-6 border border-rose-200 shadow-2xl space-y-4">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                                <AlertTriangle className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-base font-black text-[#17302B]">Hapus Akun User?</h3>
                                <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                                    Anda yakin ingin menghapus akun <span className="font-bold text-[#17302B]">{userHapus.name}</span> ({userHapus.email})? Tindakan ini tidak dapat dibatalkan.
                                </p>
                            </div>
                        </div>

                        <div className="pt-3 flex items-center justify-end gap-2 border-t border-stone-100">
                            <button
                                type="button"
                                onClick={() => setUserHapus(null)}
                                disabled={formHapus.processing}
                                className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 text-xs font-bold hover:bg-stone-50 cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleKonfirmasiHapus}
                                disabled={formHapus.processing}
                                className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:opacity-50 transition-colors cursor-pointer"
                            >
                                {formHapus.processing ? 'Menghapus...' : 'Ya, Hapus Akun'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </SuperadminLayout>
    );
}
