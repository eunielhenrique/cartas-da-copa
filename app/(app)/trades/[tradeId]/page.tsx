import { getFakeTrade } from '@/lib/fake-trades';
import TradeDetailClient from './TradeDetailClient';

export default async function TradePage({ params }: { params: Promise<{ tradeId: string }> }) {
  const { tradeId } = await params;
  return <TradeDetailClient tradeId={tradeId} />;
}
