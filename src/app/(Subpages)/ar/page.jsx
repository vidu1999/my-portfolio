import dynamic from 'next/dynamic';
import { buildMetadata } from '@/app/lib/seo';

export const metadata = buildMetadata({
  title: 'AR Experience',
  path: '/ar/',
  description:
    'Explore the portfolio of Vidura Kavinda Jayathilake in augmented reality — place a holographic 3D portfolio in your space with real projects, skills, testimonials, contact and CV download.',
});

const ARExperience = dynamic(() => import('@/app/compenents/arvr/ARExperience'), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden bg-[#0a1022]">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-60" />
      <div className="h-16 w-16 animate-spin rounded-full border-2 border-[#76e6ff]/20 border-t-[#76e6ff]" />
      <p className="mt-6 animate-pulse text-sm font-semibold tracking-[0.3em] text-[#76e6ff]">PREPARING AR EXPERIENCE…</p>
    </div>
  ),
});

export default function ARPage() {
  return <ARExperience />;
}
