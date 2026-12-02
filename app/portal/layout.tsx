import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Yönetim Portalı' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
