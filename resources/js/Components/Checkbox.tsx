import { InputHTMLAttributes } from 'react';

export default function Checkbox({
    className = '',
    ...props
}: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'rounded-md border-[#17302B]/20 text-[#2F6B4F] shadow-sm focus:ring-[#2F6B4F] ' +
                className
            }
        />
    );
}
