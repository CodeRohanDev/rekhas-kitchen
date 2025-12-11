'use client';

import { ReactNode } from 'react';

interface TableProps {
  children: ReactNode;
  className?: string;
}

export function Table({ children, className = '' }: TableProps) {
  return (
    <div className={`bg-gradient-to-br from-[#FFFBF7] to-amber-50 rounded-2xl shadow-sm border border-amber-200 overflow-hidden ${className}`}>
      <table className="w-full">{children}</table>
    </div>
  );
}

export function TableHeader({ children }: { children: ReactNode }) {
  return (
    <thead className="bg-gradient-to-r from-amber-100 to-orange-100">
      <tr className="text-left text-sm text-stone-600">{children}</tr>
    </thead>
  );
}

export function TableHead({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <th className={`px-6 py-4 font-semibold ${className}`}>{children}</th>;
}

export function TableBody({ children }: { children: ReactNode }) {
  return <tbody>{children}</tbody>;
}

export function TableRow({ children, onClick, className = '' }: { children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <tr 
      onClick={onClick}
      className={`border-t border-amber-100 hover:bg-white/50 transition-colors ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </tr>
  );
}

export function TableCell({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <td className={`px-6 py-4 ${className}`}>{children}</td>;
}
