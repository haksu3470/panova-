import type { Metadata } from 'next';
import InsaatView from '@/components/insaat/InsaatView';
import { insaatCopy } from '@/lib/insaat-copy';

const { metaTitle: title, metaDesc: description } = insaatCopy.tr;

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `${title} | Panova Group`, description, images: ['/insaat/akhisar-ev.jpg'] },
  twitter: { card: 'summary_large_image', title: `${title} | Panova Group`, description, images: ['/insaat/akhisar-ev.jpg'] },
};

export default function InsaatPage() {
  return <InsaatView />;
}
