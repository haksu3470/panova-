import type { Metadata } from 'next';
import SosyalView from '@/components/sosyal/SosyalView';
import { sosyalCopy } from '@/lib/sosyal-copy';

const { metaTitle: title, metaDesc: description } = sosyalCopy.tr;

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description },
  twitter: { card: 'summary', title, description },
};

export default function SosyalProjelerPage() {
  return <SosyalView />;
}
