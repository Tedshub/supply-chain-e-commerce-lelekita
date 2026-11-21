import { PropsWithChildren } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowLeft, Fish } from 'lucide-react';

export default function GuestLayout({ children }: PropsWithChildren) {
    return (
        <div className="min-h-screen bg-[#F6F2EA] text-[#17302B] font-sans flex flex-col justify-between p-4 sm:p-8">
            {/* Top Navigation */}
            <header className="max-w-md sm:max-w-lg mx-auto w-full flex items-center justify-between pb-6" data-aos="fade-down" data-aos-duration="600">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-xs font-bold text-[#17302B]/70 hover:text-[#17302B] transition-colors py-1 px-3 rounded-full hover:bg-white/60"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Kembali ke Beranda</span>
                </Link>
            </header>

            {/* Main Auth Card */}
            <main className="w-full max-w-md mx-auto my-auto">
                <div className="text-center mb-6" data-aos="fade-down" data-aos-delay="100" data-aos-duration="600">
                    <Link href="/" className="inline-block group">
                        <span className="font-extrabold text-3xl sm:text-4xl tracking-tight text-[#17302B] transition-transform group-hover:scale-105 inline-block">
                            lelekita<span className="text-[#EE7358]">.</span>
                        </span>
                    </Link>
                    <p className="text-xs uppercase font-extrabold tracking-widest text-[#2F6B4F] mt-1.5">
                        Marketplace Lele Segar Jaringan RW
                    </p>
                </div>

                <div className="bg-white rounded-3xl border border-[#17302B]/10 shadow-xl shadow-[#17302B]/5 p-6 sm:p-8" data-aos="fade-up" data-aos-duration="700">
                    {children}
                </div>
            </main>

            {/* Footer */}
            <footer className="text-center text-xs text-[#17302B]/50 py-6">
                © {new Date().getFullYear()} LeleKita · Lele segar, dekat dan pasti.
            </footer>
        </div>
    );
}
