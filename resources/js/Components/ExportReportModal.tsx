import { useState } from 'react';
import { X, Calendar, Download, FileSpreadsheet, Check } from 'lucide-react';

interface ExportReportModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    description: string;
    downloadUrl: string;
}

type RangePreset = 'today' | '7days' | 'month' | 'all' | 'custom';

function formatLocalDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export default function ExportReportModal({
    isOpen,
    onClose,
    title,
    description,
    downloadUrl,
}: ExportReportModalProps) {
    const now = new Date();
    const today = formatLocalDate(now);
    const firstDayOfMonth = formatLocalDate(new Date(now.getFullYear(), now.getMonth(), 1));

    const [activeRange, setActiveRange] = useState<RangePreset>('month');
    const [isAllTime, setIsAllTime] = useState(false);
    const [tglMulai, setTglMulai] = useState(firstDayOfMonth);
    const [tglSelesai, setTglSelesai] = useState(today);

    if (!isOpen) return null;

    const setQuickRange = (range: 'today' | '7days' | 'month' | 'all') => {
        setActiveRange(range);

        if (range === 'all') {
            setIsAllTime(true);
            return;
        }

        setIsAllTime(false);
        const current = new Date();
        const end = formatLocalDate(current);
        setTglSelesai(end);

        if (range === 'today') {
            setTglMulai(end);
        } else if (range === '7days') {
            const past7 = new Date(current);
            past7.setDate(past7.getDate() - 7);
            setTglMulai(formatLocalDate(past7));
        } else if (range === 'month') {
            const first = new Date(current.getFullYear(), current.getMonth(), 1);
            setTglMulai(formatLocalDate(first));
        }
    };

    const handleDownload = () => {
        let finalUrl = downloadUrl;
        if (!isAllTime) {
            const params = new URLSearchParams();
            if (tglMulai) params.append('tgl_mulai', tglMulai);
            if (tglSelesai) params.append('tgl_selesai', tglSelesai);
            const separator = finalUrl.includes('?') ? '&' : '?';
            finalUrl = `${finalUrl}${separator}${params.toString()}`;
        }
        window.location.href = finalUrl;
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
            <div
                className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 border border-[#17302B]/10 shadow-2xl relative animate-in zoom-in-95 duration-200"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-5 right-5 p-2 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-700 transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Header */}
                <div className="flex items-start gap-3.5 mb-5">
                    <div className="p-3 rounded-2xl bg-[#8DBF6A]/20 text-[#2F6B4F] shrink-0">
                        <FileSpreadsheet className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="text-lg font-black text-[#17302B]">{title}</h3>
                        <p className="text-xs text-stone-500 mt-0.5">{description}</p>
                    </div>
                </div>

                {/* Quick Presets */}
                <div className="mb-5">
                    <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-2">
                        Pilihan Rentang Cepat
                    </span>
                    <div className="grid grid-cols-4 gap-1.5 text-xs font-bold">
                        <button
                            type="button"
                            onClick={() => setQuickRange('today')}
                            className={`py-1.5 px-2 rounded-xl border transition-all text-center cursor-pointer ${
                                activeRange === 'today'
                                    ? 'bg-[#2F6B4F] text-white border-[#2F6B4F]'
                                    : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                            }`}
                        >
                            Hari Ini
                        </button>
                        <button
                            type="button"
                            onClick={() => setQuickRange('7days')}
                            className={`py-1.5 px-2 rounded-xl border transition-all text-center cursor-pointer ${
                                activeRange === '7days'
                                    ? 'bg-[#2F6B4F] text-white border-[#2F6B4F]'
                                    : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                            }`}
                        >
                            7 Hari
                        </button>
                        <button
                            type="button"
                            onClick={() => setQuickRange('month')}
                            className={`py-1.5 px-2 rounded-xl border transition-all text-center cursor-pointer ${
                                activeRange === 'month'
                                    ? 'bg-[#2F6B4F] text-white border-[#2F6B4F]'
                                    : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                            }`}
                        >
                            Bulan Ini
                        </button>
                        <button
                            type="button"
                            onClick={() => setQuickRange('all')}
                            className={`py-1.5 px-2 rounded-xl border transition-all text-center cursor-pointer ${
                                activeRange === 'all'
                                    ? 'bg-[#2F6B4F] text-white border-[#2F6B4F]'
                                    : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                            }`}
                        >
                            Semua
                        </button>
                    </div>
                </div>

                {/* Form Inputs */}
                <div className="space-y-4 mb-6">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                            Pilih Periode Tanggal
                        </span>
                        <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-stone-600">
                            <input
                                type="checkbox"
                                checked={isAllTime}
                                onChange={(e) => {
                                    const checked = e.target.checked;
                                    setIsAllTime(checked);
                                    setActiveRange(checked ? 'all' : 'custom');
                                }}
                                className="rounded text-[#2F6B4F] focus:ring-[#2F6B4F] w-4 h-4"
                            />
                            <span>Semua Waktu</span>
                        </label>
                    </div>

                    {!isAllTime ? (
                        <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#F6F2EA]/80 border border-stone-200">
                            <div className="space-y-1">
                                <label className="text-[11px] font-bold text-stone-600 flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5 text-[#2F6B4F]" />
                                    <span>Dari Tanggal</span>
                                </label>
                                <input
                                    type="date"
                                    value={tglMulai}
                                    onChange={(e) => {
                                        setTglMulai(e.target.value);
                                        setActiveRange('custom');
                                    }}
                                    className="w-full text-xs rounded-xl border-stone-200 focus:border-[#2F6B4F] focus:ring-[#2F6B4F] bg-white font-mono"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-[11px] font-bold text-stone-600 flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5 text-[#2F6B4F]" />
                                    <span>Sampai Tanggal</span>
                                </label>
                                <input
                                    type="date"
                                    value={tglSelesai}
                                    onChange={(e) => {
                                        setTglSelesai(e.target.value);
                                        setActiveRange('custom');
                                    }}
                                    className="w-full text-xs rounded-xl border-stone-200 focus:border-[#2F6B4F] focus:ring-[#2F6B4F] bg-white font-mono"
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center gap-2">
                            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>Mengekspor seluruh riwayat data tanpa batasan tanggal.</span>
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 py-3 px-4 rounded-full border border-stone-200 text-stone-600 hover:bg-stone-50 text-xs font-bold transition-all text-center"
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        onClick={handleDownload}
                        className="flex-1 py-3 px-4 rounded-full bg-[#17302B] hover:bg-[#2F6B4F] text-white text-xs font-extrabold transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5"
                    >
                        <Download className="w-4 h-4 text-[#8DBF6A]" />
                        <span>Unduh Excel</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
