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
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#03070a]">
      <p className="animate-pulse text-sm font-semibold tracking-[0.3em] text-emerald-400">PREPARING AR EXPERIENCE…</p>
    </div>
  ),
});

export default function ARPage() {
  return <ARExperience />;
}
