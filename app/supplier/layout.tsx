import type { Metadata } from 'next';
import StaffGate from '@/components/portal/StaffGate';

export const metadata: Metadata = { title: 'Tedarikçi Portalı' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <StaffGate>{children}</StaffGate>;
}
