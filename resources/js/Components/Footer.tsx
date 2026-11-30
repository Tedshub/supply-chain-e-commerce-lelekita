import { Link } from '@inertiajs/react';
import { Heart } from 'lucide-react';

interface FooterProps {
    showNavigation?: boolean;
    className?: string;
}

export default function Footer({ showNavigation = true, className = '' }: FooterProps) {
    return (
        <footer className={`bg-[#17302B] text-white/80 py-12 pb-24 md:pb-12 border-t border-white/10 ${className}`} data-aos="fade-up">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-white/10">
                    <div>
                        <span className="font-extrabold text-2xl tracking-tight text-white">
                            lelekita<span className="text-[#EE7358]">.</span>
                        </span>
                        <p className="text-sm text-white/60 mt-1 max-w-md">
                            Marketplace lele bioflok segar langsung dari kelompok kolam warga RW Kelurahan Kembangarum, Semarang Barat. Segar, higienis, dan berdaya bersama warga.
                        </p>
                    </div>

                    {showNavigation && (
                        <div className="flex items-center gap-6 text-sm text-white/70">
                            <a href="/#cara-kerja" className="hover:text-white transition-colors">Cara Kerja</a>
                            <a href="/#kolam-rw" className="hover:text-white transition-colors">Katalog Kolam</a>
                            <a href="/#jaringan-rw" className="hover:text-white transition-colors">Jaringan RW</a>
                            <Link href={route('login')} className="hover:text-white transition-colors">Masuk Akun</Link>
                        </div>
                    )}
                </div>

                <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-white/50 gap-4">
                    <p>© {new Date().getFullYear()} Lele Kita Kembangarum (LeleKita). Hak cipta dilindungi undang-undang.</p>
                    <p className="flex items-center gap-1">
                        Diberdayakan oleh PW Katele - Indonesia
                    </p>
                </div>
            </div>
        </footer>
    );
}
