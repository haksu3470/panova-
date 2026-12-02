import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Aday Girişi' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
