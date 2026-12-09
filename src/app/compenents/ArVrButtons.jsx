'use client';

/**
 * Dedicated AR/VR entry buttons shown on every subpage (top-left, opposite
 * the Home button). Hidden on the experience pages themselves.
 */
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Scan, Glasses } from 'lucide-react';

const ArVrButtons = () => {
  const pathname = usePathname() || '';
  if (/\/(ar|vr)\/?$/.test(pathname)) return null;
  return (
    <div className="fixed left-4 top-4 z-50 flex items-center gap-2">
      <Link
        href="/ar"
        aria-label="AR experience"
        name="AR"
        className="flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3.5 py-2.5 text-xs font-bold text-emerald-300 backdrop-blur-md transition hover:bg-emerald-400/20"
      >
        <Scan className="h-4 w-4" strokeWidth={1.8} />
        AR
      </Link>
      <Link
        href="/vr"
        aria-label="VR experience"
        name="VR"
        className="flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3.5 py-2.5 text-xs font-bold text-emerald-300 backdrop-blur-md transition hover:bg-emerald-400/20"
      >
        <Glasses className="h-4 w-4" strokeWidth={1.8} />
        VR
      </Link>
    </div>
  );
};

export default ArVrButtons;
