import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.tsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['"DM Sans"', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                lele: {
                    dark: '#17302B',
                    green: '#2F6B4F',
                    lightgreen: '#8DBF6A',
                    coral: '#EE7358',
                    cream: '#F6F2EA',
                },
            },
        },
    },

    plugins: [forms],
};
