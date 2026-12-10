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
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden bg-[#04060f]">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-60" />
      <div className="aurora1 absolute -left-32 top-10 h-96 w-96 rounded-full bg-emerald-500/25 blur-[130px]" />
      <div className="orb-rotate h-16 w-16 rounded-full border-2 border-emerald-400/20 border-t-emerald-400" />
      <p className="mt-6 animate-pulse text-sm font-semibold tracking-[0.3em] text-emerald-400">PREPARING AR EXPERIENCE…</p>
    </div>
  ),
});

export default function ARPage() {
  return <ARExperience />;
}
