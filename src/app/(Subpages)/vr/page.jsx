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
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden bg-[#0a1022]">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-60" />
      <div className="h-16 w-16 animate-spin rounded-full border-2 border-[#76e6ff]/20 border-t-[#76e6ff]" />
      <p className="mt-6 animate-pulse text-sm font-semibold tracking-[0.3em] text-[#76e6ff]">PREPARING VR EXPERIENCE…</p>
    </div>
  ),
});

export default function VRPage() {
  return <VRExperience />;
}
