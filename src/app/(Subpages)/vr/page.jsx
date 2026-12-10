import dynamic from 'next/dynamic';
import { buildMetadata } from '@/app/lib/seo';

export const metadata = buildMetadata({
  title: 'VR Experience',
  path: '/vr/',
  description:
    'Enter the virtual reality developer workspace of Vidura Kavinda Jayathilake — interactive project screens, holographic panels, 3D profile, skills visualization and a contact terminal, with headset VR and a 3D walkthrough fallback.',
});

const VRExperience = dynamic(() => import('@/app/compenents/arvr/VRExperience'), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden bg-[#04060f]">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-60" />
      <div className="aurora2 absolute -right-32 top-40 h-96 w-96 rounded-full bg-teal-400/20 blur-[140px]" />
      <div className="orb-rotate h-16 w-16 rounded-full border-2 border-emerald-400/20 border-t-emerald-400" />
      <p className="mt-6 animate-pulse text-sm font-semibold tracking-[0.3em] text-emerald-400">PREPARING VR EXPERIENCE…</p>
    </div>
  ),
});

export default function VRPage() {
  return <VRExperience />;
}
