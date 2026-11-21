import { ButtonHTMLAttributes } from 'react';

export default function PrimaryButton({
    className = '',
    disabled,
    children,
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            className={
                `inline-flex items-center justify-center rounded-xl border border-transparent bg-[#2F6B4F] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition duration-150 ease-in-out hover:bg-[#17302B] focus:bg-[#17302B] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F] focus:ring-offset-2 active:bg-[#17302B] ${
                    disabled && 'opacity-35 cursor-not-allowed'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
