import React from 'react';

function toUiType(type) {
  const value = String(type || 'Blue').toLowerCase();
  if (value.includes('purple')) return 'defi';
  if (value.includes('gold')) return 'reward';
  return 'transfer';
}

const TYPE_CONFIG = {
  defi: { color: 'text-primary', icon: 'timeline', label: 'DeFi Activity', bg: 'bg-primary-container/30' },
  reward: { color: 'text-tertiary', icon: 'redeem', label: 'Reward Activity', bg: 'bg-tertiary-container/30' },
  transfer: { color: 'text-secondary', icon: 'swap_horiz', label: 'Transfer Activity', bg: 'bg-secondary-container/30' },
};

export default function HistoryScreen({ stats, monster, walletAddress, analysisSource, analysisReason }) {
  const dominantType = toUiType(monster?.monsterType);
  const cfg = TYPE_CONFIG[dominantType];
  const totalVolume = stats?.totalVolume ?? 0;

  const transactions = [
    {
      id: 'transfer',
      icon: 'swap_horiz',
      title: 'Transfer Transactions',
      sub: `${stats?.transferCount ?? 0} transfers on Celo`,
      amount: stats?.transferCount ?? 0,
      color: 'text-secondary',
      negative: true,
    },
    {
      id: 'defi',
      icon: 'timeline',
      title: 'DeFi / Trade',
      sub: `${stats?.defiCount ?? 0} protocol interactions`,
      amount: stats?.defiCount ?? 0,
      color: 'text-primary',
      negative: false,
    },
    {
      id: 'reward',
      icon: 'redeem',
      title: 'Rewards & Other',
      sub: `${stats?.rewardCount ?? 0} reward events`,
      amount: stats?.rewardCount ?? 0,
      color: 'text-tertiary',
      negative: false,
    },
    {
      id: 'days',
      icon: 'calendar_month',
      title: 'Active Days',
      sub: 'Days with on-chain activity',
      amount: stats?.activeDays ?? 0,
      color: 'text-on-surface',
      negative: false,
    },
  ];

  const sourceLabel =
    analysisSource === 'blockscout'
      ? 'Live wallet data'
      : analysisSource === 'manual'
      ? 'Manual demo'
      : 'Preset demo';

  return (
    <main className="max-w-3xl mx-auto px-6 pt-24 pb-32">
      {/* Header Section */}
      <section className="mb-10 mt-4">
        <h2 className="font-headline text-3xl font-bold tracking-[-0.02em] text-on-surface mb-1">
          Recent Activity
        </h2>
        <p className="font-body text-on-surface-variant text-base">
          {walletAddress ? 'Your live wallet activity on Celo Sepolia.' : 'Demo preset wallet activity.'}
        </p>
        <span className="inline-block mt-2 bg-surface-container-high text-on-surface-variant rounded-full px-3 py-1 text-xs font-label uppercase tracking-[0.05em]">
          Source: {sourceLabel}
        </span>
      </section>

      {/* Balance Card */}
      <section className="mb-10">
        <div className="bg-surface-container-lowest rounded-xl p-8 relative overflow-hidden shadow-[0_32px_32px_0_rgba(45,47,49,0.04)] group hover:bg-surface-bright transition-colors duration-300">
          {/* Progress Pulse bar */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-secondary to-secondary-fixed" />

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
            <div>
              <span className="font-label text-sm uppercase tracking-[0.05em] text-on-surface-variant mb-2 block">
                Total Volume
              </span>
              <div className="font-headline text-5xl font-bold tracking-[-0.02em] text-primary flex items-baseline gap-1">
                <span className="text-2xl">◈</span>
                {totalVolume.toLocaleString()}
                <span className="text-xl text-primary-dim ml-1">CELO</span>
              </div>
            </div>

            <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-label uppercase tracking-[0.05em] font-bold ${cfg.bg} ${cfg.color}`}>
              <span className="material-symbols-outlined text-base">{cfg.icon}</span>
              {cfg.label}
            </div>
          </div>

          {/* Tx count */}
          <div className="mt-6 text-right">
            <span className="font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant">
              Total Transactions
            </span>
            <span className="ml-2 font-headline font-bold text-on-surface">
              {stats?.txCount ?? 0}
            </span>
          </div>
        </div>
      </section>

      {/* Transaction List */}
      <section>
        <div className="flex justify-between items-center mb-5">
          <h3 className="font-headline text-xl font-semibold text-on-surface">Breakdown</h3>
          {analysisReason && (
            <span className="text-xs text-on-surface-variant font-body">{analysisReason}</span>
          )}
        </div>

        <div className="space-y-3">
          {transactions.map((tx, idx) => (
            <div
              key={tx.id}
              className={`${idx % 2 === 0 ? 'bg-surface-container-low' : 'bg-surface'} rounded-xl p-5 flex items-center justify-between hover:bg-surface-container transition-colors group cursor-default`}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-surface-container-lowest flex items-center justify-center shadow-[0_4px_12px_0_rgba(45,47,49,0.04)]">
                  <span className={`material-symbols-outlined ${tx.color}`} style={{ fontVariationSettings: "'FILL' 1" }}>
                    {tx.icon}
                  </span>
                </div>
                <div>
                  <h4 className="font-headline font-semibold text-on-surface">{tx.title}</h4>
                  <p className="font-body text-sm text-on-surface-variant">{tx.sub}</p>
                </div>
              </div>
              <div className="text-right">
                <span className={`font-headline font-bold text-lg block ${tx.color}`}>
                  {tx.negative ? '-' : '+'}{tx.amount}
                </span>
                <span className="font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant">
                  events
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
