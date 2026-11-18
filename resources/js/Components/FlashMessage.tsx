import { usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function FlashMessage() {
    const { flash } = usePage<PageProps>().props;
    const [pesan, setPesan] = useState<{ tipe: 'success' | 'error' | 'info'; teks: string } | null>(null);

    useEffect(() => {
        if (flash?.success) {
            setPesan({ tipe: 'success', teks: flash.success });
        } else if (flash?.error) {
            setPesan({ tipe: 'error', teks: flash.error });
        } else if (flash?.info) {
            setPesan({ tipe: 'info', teks: flash.info });
        }
    }, [flash]);

    if (!pesan) return null;

    return (
        <div className="fixed top-24 right-4 z-50 max-w-md w-full animate-in fade-in slide-in-from-top-4 duration-300">
            <div
                className={`p-4 rounded-2xl shadow-xl border flex items-start gap-3 ${
                    pesan.tipe === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : pesan.tipe === 'error'
                        ? 'bg-rose-50 border-rose-200 text-rose-900'
                        : 'bg-blue-50 border-blue-200 text-blue-900'
                }`}
            >
                {pesan.tipe === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />}
                {pesan.tipe === 'error' && <AlertCircle className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />}
                {pesan.tipe === 'info' && <Info className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />}

                <div className="flex-1 text-sm font-medium leading-relaxed">{pesan.teks}</div>

                <button
                    onClick={() => setPesan(null)}
                    className="p-1 rounded-full hover:bg-black/5 text-stone-500 hover:text-stone-800 transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
