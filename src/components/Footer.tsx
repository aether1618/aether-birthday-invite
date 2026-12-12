import { Lock } from 'lucide-react';

interface FooterProps {
  onOpenHostAuth: () => void;
}

export function Footer({ onOpenHostAuth }: FooterProps) {
  return (
    <footer className="px-6 py-7 border-t border-[#7C1D1D]/15 text-center">
      <p className="text-sm font-bold text-[#1E1A19] tracking-tight mb-2.5">
        Created by Aether
      </p>
      <button
        type="button"
        onClick={onOpenHostAuth}
        className="min-h-[44px] px-5 py-2 rounded-[12px] border border-[#7C1D1D]/35 bg-[#FAF6F0]/85 hover:bg-white font-hand text-sm font-semibold text-[#7C1D1D] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
      >
        <Lock className="w-3.5 h-3.5" />
        <span>Host Login</span>
      </button>
    </footer>
  );
}
