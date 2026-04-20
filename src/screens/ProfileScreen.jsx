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
  monster, stats, renderUrl, canonicalRenderUrl, canonicalImageUrl, canonicalMetadataUrl,
  walletAddress, level, stage, contractAddress, hasMinted,
  character, stageSuffix, imageLocalUrl // Props from App
}) {
  const traits = decodeTraits(monster?.traitFlags || 0);
  const mood = monster?.mood || 'Neutral';
  const monsterType = monster?.monsterType || 'Blue';
  const txCount = stats?.txCount ?? 0;
  const mintProgress = Math.min(100, Math.round((txCount / 40) * 100));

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
              {hasMinted ? 'MiniMonster' : (walletAddress ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : 'Guardian Spirit')}
            </h2>
            <p className="font-body text-on-surface-variant text-sm mb-3 flex items-center gap-1.5">
              {monsterType} DNA • <img src={imageLocalUrl} className="w-5 h-5 object-contain" alt="Monster" /> Stage {stage}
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
          value={stats?.activeDays ?? 0}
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
              className={`px-4 py-2 rounded-full text-sm font-label uppercase tracking-[0.05em] font-bold flex items-center gap-2 ${i < stage ? 'bg-gradient-to-br from-primary to-primary-container text-on-primary shadow-sm' : 'bg-surface-container-high text-on-surface-variant'}`}
            >
              <img src={`/${character}-stage-${i + 1}${i + 1 === 3 ? (stageSuffix.includes('_') ? '_' + stageSuffix.split('_')[1] : '_1') : ''}.png`} className="w-5 h-5 object-contain" alt="" />
              Stage {i + 1}
            </span>
          ))}
          <span className="px-4 py-2 rounded-full text-sm font-label uppercase tracking-[0.05em] bg-surface-container-high text-on-surface-variant">
            {monsterType.toUpperCase()} DNA
          </span>
          {/* Digital Assets Section */}
          {walletAddress && (
            <div className="w-full mt-4 bg-surface-container-high rounded-3xl p-6 mb-20 border border-outline-variant/10">
              <h3 className="font-title text-sm border-b border-outline-variant/10 pb-4 mb-4 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Digital Assets
              </h3>

              <div className="mb-6">
                <p className="font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant mb-2">Metadata URL (JSON)</p>
                <div className="flex items-center gap-2 bg-surface-container-low p-3 rounded-xl border border-outline-variant/5">
                  <p className="font-body text-xs text-on-surface truncate flex-grow">
                    {canonicalMetadataUrl || 'Syncing metadata...'}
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
                <p className="font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant mb-2">Image URL (Asset)</p>
                <div className="flex items-center gap-2 bg-surface-container-low p-3 rounded-xl border border-outline-variant/5">
                  <p className="font-body text-xs text-on-surface truncate flex-grow">
                    {canonicalImageUrl || 'Syncing image...'}
                  </p>
                  {canonicalImageUrl && (
                    <a
                      href={canonicalImageUrl}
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
                href={stage >= 3 ? `https://celo-sepolia.blockscout.com/address/${contractAddress}` : '#'}
                target={stage >= 3 ? "_blank" : "_self"}
                rel="noopener noreferrer"
                onClick={(e) => stage < 3 && e.preventDefault()}
                className={`w-full flex items-center justify-center gap-2 py-3 bg-surface-container-low text-on-surface rounded-xl font-label text-xs uppercase tracking-[0.05em] font-bold transition-all mt-6
                ${stage < 3 ? 'opacity-40 cursor-not-allowed grayscale' : 'hover:bg-surface-container-highest'}`}
                title={stage < 3 ? "Unlock Stage 3 to view on blockchain" : "View on Blockscout"}
              >
                <span className="material-symbols-outlined text-sm">{stage >= 3 ? 'open_in_new' : 'lock'}</span>
                {stage >= 3 ? 'View on Blockscout' : 'Blockchain Link (Locked)'}
              </a>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
