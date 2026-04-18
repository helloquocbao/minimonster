import React from 'react';

function decodeTraits(traitFlags = 0) {
  const items = [];
  if (traitFlags & (1 << 0)) items.push({ label: 'Purple Horn', icon: '🦄' });
  if (traitFlags & (1 << 1)) items.push({ label: 'Blue Tail', icon: '💧' });
  if (traitFlags & (1 << 2)) items.push({ label: 'Golden Aura', icon: '✨' });
  if (traitFlags & (1 << 3)) items.push({ label: 'Arc Wings', icon: '🪽' });
  if (traitFlags & (1 << 4)) items.push({ label: 'Rainbow Pattern', icon: '🌈' });
  return items;
}

function StatBar({ icon, label, value, max, colorClass, bgClass }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="bg-surface-container-low rounded-3xl p-5">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <span className={`material-symbols-outlined ${colorClass} text-xl`}>{icon}</span>
          <span className="font-label text-sm uppercase tracking-wider text-on-surface font-semibold">{label}</span>
        </div>
        <span className={`font-headline font-bold ${colorClass}`}>{value}/{max}</span>
      </div>
      <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
        <div
          className={`h-full ${bgClass} rounded-full transition-all duration-700`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function ProfileScreen({ 
  monster, stats, renderUrl, canonicalRenderUrl, canonicalMetadataUrl, 
  walletAddress, level, stage, contractAddress, hasMinted 
}) {
  const traits = decodeTraits(monster?.traitFlags || 0);
  const mood = monster?.mood || 'Neutral';
  const monsterType = monster?.monsterType || 'Blue';

  // Map stats to profile stat bars
  const activeDays = stats?.activeDays ?? 0;
  const txCount = stats?.txCount ?? 0;
  const rewardCount = stats?.rewardCount ?? 0;
  const mintProgress = Math.min(100, Math.round((txCount / 40) * 100)); // 40 txs for Stage 3

  const walletAddressStr = walletAddress || '0x0';
  const lastChar = walletAddressStr.slice(-1).toLowerCase();
  const isEvenWallet = !isNaN(parseInt(lastChar, 16)) ? (parseInt(lastChar, 16) % 2 === 0) : true;
  const character = isEvenWallet ? 'bear' : 'bull';

  const currentStage = stage || 1;
  let stageSuffix = currentStage.toString();
  
  if (currentStage >= 3) {
    let colorId = 1; // Blue / Nhẹ nhàng
    if (monster?.monsterType === 'Purple') colorId = 2; // Dark
    if (monster?.monsterType === 'Gold') colorId = 3;   // Sặc sỡ
    stageSuffix = `3_${colorId}`;
  }

  const imageLocalUrl = `/${character}-stage-${stageSuffix}.png`;

  return (
    <main className="flex-grow pt-24 pb-32 px-6 max-w-md mx-auto w-full">
      {/* Pet Profile Card */}
      <section className="bg-surface-container-lowest rounded-[2rem] p-6 mb-6 shadow-[0_32px_32px_0_rgba(45,47,49,0.04)] relative">
        {/* Neon pip */}
        <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-tertiary shadow-[0_0_8px_rgba(182,0,81,0.6)]" />

        <div className="flex items-center gap-5 mb-6">
          {/* Avatar */}
          <div className="w-24 h-24 rounded-full overflow-hidden shadow-sm flex-shrink-0 bg-surface-container-high flex items-center justify-center">
            {true ? (
              <img 
                src={imageLocalUrl} 
                alt={`${character} Stage ${stageSuffix}`} 
                className="w-full h-full object-cover" 
                onError={(e) => {
                  e.target.onerror = null;
                  if (renderUrl) {
                    e.target.src = `${renderUrl}?t=${Date.now()}`;
                  } else {
                    e.target.src = '/vite.svg';
                  }
                }}
              />
            ) : (
              <span className="text-5xl">🥚</span>
            )}
          </div>

          {/* Info */}
          <div>
            <div className={`inline-flex px-2 py-0.5 rounded-md text-[8px] font-label uppercase tracking-widest mb-1 ${hasMinted ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-secondary/10 text-secondary border border-secondary/20'}`}>
              {hasMinted ? 'On-chain NFT' : 'Spirit Companion'}
            </div>
            <h2 className="font-headline font-bold text-3xl tracking-tight text-on-surface mb-1">
              {hasMinted ? 'MiniMonster' : 'Guardian Spirit'}
            </h2>
            <p className="font-body text-on-surface-variant text-sm mb-3">
              {monsterType} DNA • Stage {stage}
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="bg-surface-container-high text-on-surface px-3 py-1 rounded-full text-xs font-label uppercase tracking-[0.05em]">
                Lv.{level}
              </span>
              <span className="bg-surface-container-high text-on-surface px-3 py-1 rounded-full text-xs font-label uppercase tracking-[0.05em]">
                {mood}
              </span>
              {traits.slice(0, 2).map((t) => (
                <span key={t.label} className="bg-surface-container-high text-on-surface px-3 py-1 rounded-full text-xs font-label uppercase tracking-[0.05em]">
                  {t.icon} {t.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 border-t border-outline-variant/20 pt-5 mt-1">
          <div className="text-center">
            <p className="font-label text-on-surface-variant text-xs uppercase tracking-wider mb-1">TXs</p>
            <p className="font-headline font-semibold text-lg text-primary">{stats?.txCount ?? 0}</p>
          </div>
          <div className="text-center border-l border-r border-outline-variant/20">
            <p className="font-label text-on-surface-variant text-xs uppercase tracking-wider mb-1">Volume</p>
            <p className="font-headline font-semibold text-lg text-primary truncate">{stats?.totalVolume ?? 0}</p>
          </div>
          <div className="text-center">
            <p className="font-label text-on-surface-variant text-xs uppercase tracking-wider mb-1">Streak</p>
            <p className="font-headline font-semibold text-lg text-primary">{stats?.activeDays ?? 0}</p>
          </div>
        </div>
      </section>

      {/* Activity Stats */}
      <section className="space-y-4">
        <h3 className="font-headline font-bold text-xl text-on-surface tracking-tight">Evolve & Mint</h3>

        <StatBar
          icon="local_fire_department"
          label="Tx Streak (Days)"
          value={activeDays}
          max={30}
          colorClass="text-secondary"
          bgClass="bg-gradient-to-r from-secondary to-secondary-fixed shadow-[0_0_10px_rgba(38,230,255,0.4)]"
        />

        <StatBar
          icon="diamond"
          label="Mint Readiness (Stage 3)"
          value={mintProgress}
          max={100}
          colorClass="text-primary"
          bgClass="bg-gradient-to-r from-primary to-primary-container shadow-[0_0_10px_rgba(198,131,255,0.4)]"
        />
      </section>

      {/* Traits / Items */}
      {traits.length > 0 && (
        <section className="mt-6">
          <h3 className="font-headline font-bold text-xl text-on-surface tracking-tight mb-3">Traits</h3>
          <div className="flex flex-wrap gap-2">
            {traits.map((t) => (
              <span
                key={t.label}
                className="bg-surface-container-lowest border border-outline-variant/20 text-on-surface px-4 py-2 rounded-full text-sm font-body shadow-[0_4px_12px_0_rgba(45,47,49,0.04)]"
              >
                {t.icon} {t.label}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Evolution path */}
      <section className="mt-6">
        <h3 className="font-headline font-bold text-xl text-on-surface tracking-tight mb-3">Evolution</h3>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: Math.max(1, stage) }, (_, i) => (
            <span
              key={i}
              className={`px-4 py-2 rounded-full text-sm font-label uppercase tracking-[0.05em] font-bold ${i < stage ? 'bg-gradient-to-br from-primary to-primary-container text-on-primary shadow-sm' : 'bg-surface-container-high text-on-surface-variant'}`}
            >
              Stage {i + 1}
            </span>
          ))}
          <span className="px-4 py-2 rounded-full text-sm font-label uppercase tracking-[0.05em] bg-surface-container-high text-on-surface-variant">
            {monsterType.toUpperCase()} DNA
          </span>
        </div>
      </section>

      {/* Digital Assets Section */}
      {walletAddress && (
        <section className="mt-8 bg-surface-container-lowest rounded-3xl p-6 border border-outline-variant/10">
          <h3 className="font-headline font-bold text-xl text-on-surface tracking-tight mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">token</span>
            Digital Assets
          </h3>
          
          <div className="space-y-4">
            <div>
              <p className="font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant mb-2">Metadata URL</p>
              <div className="flex items-center gap-2 bg-surface-container-low p-3 rounded-xl border border-outline-variant/5">
                <p className="font-body text-xs text-on-surface truncate flex-grow">
                  {canonicalMetadataUrl || 'Pending mint...'}
                </p>
                {canonicalMetadataUrl && (
                  <a 
                    href={canonicalMetadataUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="p-1 px-3 bg-primary/10 text-primary rounded-lg text-xs font-bold hover:bg-primary/20 transition-colors"
                  >
                    Open
                  </a>
                )}
              </div>
            </div>

            <div>
              <p className="font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant mb-2">Image URL (SVG)</p>
              <div className="flex items-center gap-2 bg-surface-container-low p-3 rounded-xl border border-outline-variant/5">
                <p className="font-body text-xs text-on-surface truncate flex-grow">
                  {canonicalRenderUrl || 'Pending mint...'}
                </p>
                {canonicalRenderUrl && (
                  <a 
                    href={canonicalRenderUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="p-1 px-3 bg-primary/10 text-primary rounded-lg text-xs font-bold hover:bg-primary/20 transition-colors"
                  >
                    View
                  </a>
                )}
              </div>
            </div>

            <a 
              href={`https://celo-sepolia.blockscout.com/address/${contractAddress}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-3 bg-surface-container-high text-on-surface rounded-xl font-label text-xs uppercase tracking-[0.05em] font-bold hover:bg-surface-container-highest transition-colors mt-2"
            >
              <span className="material-symbols-outlined text-sm">open_in_new</span>
              View on Blockscout
            </a>
          </div>
        </section>
      )}
    </main>
  );
}
