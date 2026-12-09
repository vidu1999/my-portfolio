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
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#03070a]">
      <p className="animate-pulse text-sm font-semibold tracking-[0.3em] text-emerald-400">PREPARING VR EXPERIENCE…</p>
    </div>
  ),
});

export default function VRPage() {
  return <VRExperience />;
}
