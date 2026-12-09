'use client';

/**
 * Floating AR/VR icon button — the single entry point to the AR and VR
 * experiences, in the same floating style as the Home and Ask AI buttons.
 * Pressing it reveals two small options (AR Experience / VR Experience).
 * Hidden on the experience pages themselves.
 */
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Scan, Glasses, X } from 'lucide-react';

const ArVrButtons = () => {
  const pathname = usePathname() || '';
  const [open, setOpen] = useState(false);
  if (/\/(ar|vr)\/?$/.test(pathname)) return null;

  return (
    <div className="fixed bottom-4 left-4 z-[60] flex flex-col items-start gap-2">
      {open && (
        <>
          <Link
            href="/ar"
            name="AR"
            aria-label="AR experience"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-full custom-bg px-4 py-2.5 text-sm font-bold text-foreground transition hover:text-accent"
          >
            <Scan className="h-4 w-4" strokeWidth={1.5} />
            AR Experience
          </Link>
          <Link
            href="/vr"
            name="VR"
            aria-label="VR experience"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-full custom-bg px-4 py-2.5 text-sm font-bold text-foreground transition hover:text-accent"
          >
            <Glasses className="h-4 w-4" strokeWidth={1.5} />
            VR Experience
          </Link>
        </>
      )}
      <button
        type="button"
        name="AR/VR"
        aria-label="AR / VR experiences"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="text-foreground rounded-full flex items-center justify-center custom-bg w-fit"
      >
        <span className="relative flex h-14 w-14 items-center justify-center hover:text-accent">
          {open ? <X className="h-6 w-6" strokeWidth={1.5} /> : <Glasses className="h-6 w-6" strokeWidth={1.5} />}
          <span className="peer absolute left-0 top-0 h-full w-full bg-transparent" />
          <span className="absolute left-full top-1/2 mx-2 hidden -translate-y-1/2 whitespace-nowrap rounded-md bg-background px-2 py-1 text-sm text-foreground shadow-1g peer-hover:block">
            AR / VR
          </span>
        </span>
      </button>
    </div>
  );
};

export default ArVrButtons;
