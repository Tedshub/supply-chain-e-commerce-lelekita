import '../css/app.css';
import './bootstrap';

import AOS from 'aos';
import 'aos/dist/aos.css';
import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

const appName = import.meta.env.VITE_APP_NAME || 'LeleKita';

createInertiaApp({
    title: (title) => {
        if (!title) return appName;
        if (title.includes(appName)) return title;
        return `${title} — ${appName}`;
    },
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);
        root.render(<App {...props} />);

        // Inisialisasi AOS untuk animasi saat pertama dibuka, direfresh, dan saat scroll
        AOS.init({
            duration: 800,
            easing: 'ease-out-cubic',
            once: false,
            offset: 40,
        });

        // Refresh AOS setiap kali ada navigasi atau halaman baru dimuat
        router.on('navigate', () => {
            setTimeout(() => {
                AOS.refreshHard();
            }, 60);
        });
    },
    progress: {
        color: '#4B5563',
    },
});
