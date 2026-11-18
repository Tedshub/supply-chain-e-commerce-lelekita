import { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import SuperadminLayout from '@/Layouts/SuperadminLayout';
import { Users, Plus, Edit2, Trash2, X, Check, Shield } from 'lucide-react';

interface RwData {
    id: number;
    nama: string;
}

interface AdminItem {
    id: number;
    name: string;
    email: string;
    rw_id: number | null;
    rw: { id: number; nama: string } | null;
    created_at: string;
}

interface Props {
    admins: {
        data: AdminItem[];
        links: any[];
    };
    rws: RwData[];
}

export default function AdminIndex({ admins, rws }: Props) {
    const [tampilModal, setTampilModal] = useState(false);
    const [adminDiedit, setAdminDiedit] = useState<AdminItem | null>(null);

    const formTambah = useForm({
        name: '',
        email: '',
        password: '',
        rw_id: '',
    });

    const formEdit = useForm({
        name: '',
        email: '',
        password: '',
        rw_id: '',
    });

    const formHapus = useForm({});

    const handleBukaTambah = () => {
        formTambah.reset();
        setAdminDiedit(null);
        setTampilModal(true);
    };

    const handleBukaEdit = (item: AdminItem) => {
        setAdminDiedit(item);
        formEdit.setData({
            name: item.name,
            email: item.email,
            password: '',
            rw_id: item.rw_id ? String(item.rw_id) : '',
        });
        setTampilModal(true);
    };

    const handleSubmitTambah = (e: React.FormEvent) => {
        e.preventDefault();
        formTambah.post(route('superadmin.admins.store'), {
            onSuccess: () => {
                setTampilModal(false);
                formTambah.reset();
            },
        });
    };

    const handleSubmitEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!adminDiedit) return;
        formEdit.put(route('superadmin.admins.update', adminDiedit.id), {
            onSuccess: () => {
                setTampilModal(false);
                setAdminDiedit(null);
            },
        });
    };

    const handleHapus = (adminId: number, nama: string) => {
        if (confirm(`Yakin ingin menghapus akun admin ${nama}?`)) {
            formHapus.delete(route('superadmin.admins.destroy', adminId));
        }
    };

    return (
        <SuperadminLayout>
            <Head title="Kelola Admin RW - Superadmin" />

            <div className="space-y-6 max-w-6xl">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <Users className="w-6 h-6 text-[#2F6B4F]" />
                            <h1 className="text-2xl font-black text-[#17302B]">Kelola Akun Admin RW</h1>
                        </div>
                        <p className="text-sm text-[#17302B]/70 mt-1">
                            Atur kredensial dan penugasan RW untuk setiap admin wilayah.
                        </p>
                    </div>
                    <button
                        onClick={handleBukaTambah}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2F6B4F] text-white text-xs font-bold hover:bg-[#17302B] transition-all shadow-sm"
                    >
                        <Plus className="w-4 h-4" />
                        Tambah Admin Baru
                    </button>
                </div>

                {/* Table */}
                <div className="bg-white rounded-2xl border border-[#17302B]/10 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-[#F6F2EA] text-[#17302B]/70 uppercase font-black tracking-wider text-[10px] border-b border-[#17302B]/10">
                                <tr>
                                    <th className="py-3.5 px-4">Nama & Email</th>
                                    <th className="py-3.5 px-4">Penugasan RW</th>
                                    <th className="py-3.5 px-4">Terdaftar</th>
                                    <th className="py-3.5 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#17302B]/5">
                                {admins.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="py-8 text-center text-gray-400">
                                            Belum ada admin RW terdaftar.
                                        </td>
                                    </tr>
                                ) : (
                                    admins.data.map((item) => (
                                        <tr key={item.id} className="hover:bg-[#F6F2EA]/40 transition-colors">
                                            <td className="py-3 px-4">
                                                <div className="font-bold text-[#17302B] text-sm">{item.name}</div>
                                                <div className="text-gray-500 text-xs">{item.email}</div>
                                            </td>
                                            <td className="py-3 px-4">
                                                {item.rw ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#2F6B4F]/10 text-[#2F6B4F]">
                                                        <Shield className="w-3 h-3" />
                                                        {item.rw.nama}
                                                    </span>
                                                ) : (
                                                    <span className="text-amber-600 italic text-xs">
                                                        Belum ditugaskan
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3 px-4 text-gray-500">
                                                {item.created_at}
                                            </td>
                                            <td className="py-3 px-4 text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    <button
                                                        onClick={() => handleBukaEdit(item)}
                                                        className="p-1.5 rounded-lg text-gray-500 hover:text-[#2F6B4F] hover:bg-gray-100 transition-colors"
                                                        title="Edit Admin"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleHapus(item.id, item.name)}
                                                        className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                                                        title="Hapus Admin"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal Tambah / Edit */}
            {tampilModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md p-6 border border-[#17302B]/10 shadow-xl space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-[#17302B]/10">
                            <h3 className="text-base font-bold text-[#17302B]">
                                {adminDiedit ? 'Edit Admin RW' : 'Tambah Admin RW Baru'}
                            </h3>
                            <button
                                onClick={() => setTampilModal(false)}
                                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form
                            onSubmit={adminDiedit ? handleSubmitEdit : handleSubmitTambah}
                            className="space-y-3.5 text-xs"
                        >
                            <div>
                                <label className="block font-bold text-[#17302B] mb-1">Nama Lengkap</label>
                                <input
                                    type="text"
                                    required
                                    value={adminDiedit ? formEdit.data.name : formTambah.data.name}
                                    onChange={(e) =>
                                        adminDiedit
                                            ? formEdit.setData('name', e.target.value)
                                            : formTambah.setData('name', e.target.value)
                                    }
                                    placeholder="Contoh: Pak Suparman"
                                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:ring-[#2F6B4F] focus:border-[#2F6B4F]"
                                />
                            </div>

                            <div>
                                <label className="block font-bold text-[#17302B] mb-1">Email Akun</label>
                                <input
                                    type="email"
                                    required
                                    value={adminDiedit ? formEdit.data.email : formTambah.data.email}
                                    onChange={(e) =>
                                        adminDiedit
                                            ? formEdit.setData('email', e.target.value)
                                            : formTambah.setData('email', e.target.value)
                                    }
                                    placeholder="admin@lelekita.id"
                                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:ring-[#2F6B4F] focus:border-[#2F6B4F]"
                                />
                            </div>

                            <div>
                                <label className="block font-bold text-[#17302B] mb-1">
                                    {adminDiedit ? 'Password Baru (Opsional)' : 'Password Awal'}
                                </label>
                                <input
                                    type="password"
                                    required={!adminDiedit}
                                    value={adminDiedit ? formEdit.data.password : formTambah.data.password}
                                    onChange={(e) =>
                                        adminDiedit
                                            ? formEdit.setData('password', e.target.value)
                                            : formTambah.setData('password', e.target.value)
                                    }
                                    placeholder={adminDiedit ? 'Kosongkan jika tidak diganti' : 'Minimal 8 karakter'}
                                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:ring-[#2F6B4F] focus:border-[#2F6B4F]"
                                />
                            </div>

                            <div>
                                <label className="block font-bold text-[#17302B] mb-1">Penugasan Kolam RW</label>
                                <select
                                    value={adminDiedit ? formEdit.data.rw_id : formTambah.data.rw_id}
                                    onChange={(e) =>
                                        adminDiedit
                                            ? formEdit.setData('rw_id', e.target.value)
                                            : formTambah.setData('rw_id', e.target.value)
                                    }
                                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:ring-[#2F6B4F] focus:border-[#2F6B4F]"
                                >
                                    <option value="">-- Pilih Kolam RW --</option>
                                    {rws.map((rw) => (
                                        <option key={rw.id} value={rw.id}>
                                            {rw.nama}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="pt-3 flex items-center justify-end gap-2 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setTampilModal(false)}
                                    className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 font-bold hover:bg-gray-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={adminDiedit ? formEdit.processing : formTambah.processing}
                                    className="px-5 py-2 rounded-xl bg-[#2F6B4F] text-white font-bold hover:bg-[#17302B] disabled:opacity-50 transition-colors"
                                >
                                    {adminDiedit ? 'Simpan Perubahan' : 'Buat Akun Admin'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </SuperadminLayout>
    );
}
