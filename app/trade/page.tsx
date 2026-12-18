import type { Metadata } from 'next';
import TradeView from '@/components/trade/TradeView';
import { tradeCopy } from '@/lib/trade-copy';

const { metaTitle: title, metaDesc: description } = tradeCopy.tr;

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description },
  twitter: { card: 'summary', title, description },
};

export default function TradePage() {
  return <TradeView />;
}
