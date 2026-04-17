import React from 'react';

export default function HomeScreen({
  canonicalRenderUrl,
  renderUrl,
  mood,
  level,
  loading,
  hasMinted,
  walletAddress,
  activeTokenId,
  mintBusy,
  syncBusy,
  onSync,
  onMint,
  onClaim,
  isMiniPay,
  contractAddress,
  chainOk,
}) {
  const canMint = walletAddress && contractAddress && !mintBusy && chainOk && hasMinted === false;
  const canSync = walletAddress && !syncBusy && chainOk;

  return (
    <main className="flex-grow flex flex-col items-center justify-center px-6 pt-24 pb-32 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary-container/20 rounded-full blur-[100px] -z-10 pointer-events-none" />

      {/* Monster Name & Badge */}
      <div className="text-center mb-6 relative">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-high text-on-surface-variant text-[10px] font-label uppercase tracking-[0.1em] mb-3">
          <span className={`w-2 h-2 rounded-full ${hasMinted ? 'bg-primary' : 'bg-secondary'} animate-pulse`} />
          {hasMinted ? `Token #${activeTokenId}` : 'Spirit Companion'}
        </div>
        <h2 className="font-headline text-4xl font-black text-on-surface tracking-tighter">
          {hasMinted ? 'MiniMonster NFT' : 'Guardian Spirit'}
        </h2>
      </div>

      {/* Status badge */}
      <div className="mb-4 flex items-center gap-2">
        {loading ? (
          <span className="bg-surface-container-high text-on-surface-variant rounded-full px-4 py-1.5 text-xs font-label uppercase tracking-[0.05em] font-bold animate-pulse">
            Syncing…
          </span>
        ) : (
          <>
            <span className={`rounded-full px-4 py-1.5 text-xs font-label uppercase tracking-[0.05em] font-bold ${hasMinted ? 'bg-gradient-to-r from-primary to-primary-container text-on-primary' : 'bg-secondary-container text-on-secondary-container'}`}>
              Lv.{level}
            </span>
            <span className="bg-surface-container-high text-on-surface-variant rounded-full px-4 py-1.5 text-xs font-label uppercase tracking-[0.05em]">
              {mood}
            </span>
          </>
        )}
      </div>

      {/* Monster Stage (Glass Pedestal) */}
      <div className="relative w-72 h-72 flex items-center justify-center mb-10">
        {/* Pedestal shadow */}
        <div className="absolute bottom-4 w-48 h-10 bg-surface-container-highest rounded-[100%] opacity-40 blur-md" />

        {/* Pet Character Image */}
        {canonicalRenderUrl ? (
          <img
            src={`${canonicalRenderUrl}${canonicalRenderUrl.includes('?') ? '&' : '?'}t=${Date.now()}`}
            alt="MiniMonster"
            className="w-full h-full object-contain relative z-10 drop-shadow-[0_20px_50px_rgba(0,0,0,0.3)] animate-float"
          />
        ) : (
          <div className="relative z-10 w-56 h-56 flex items-center justify-center">
            <div className="text-8xl animate-bounce-slow select-none">
              {loading ? '⏳' : '🥚'}
            </div>
          </div>
        )}
      </div>

      {/* Action Row: Sync | Feed (Mint) | Claim */}
      <div className="flex items-end justify-center gap-6 w-full max-w-sm z-20">

        {/* Sync */}
        <div className="flex flex-col items-center gap-3">
          <button
            id="btn-sync"
            onClick={onSync}
            disabled={!canSync || syncBusy}
            className="w-16 h-16 rounded-full bg-surface-container-highest text-on-surface flex items-center justify-center hover:bg-surface-dim transition-colors shadow-[0_8px_16px_0_rgba(45,47,49,0.06)] active:scale-95 duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className={`material-symbols-outlined text-2xl ${syncBusy ? 'animate-spin' : ''}`}>sync</span>
          </button>
          <span className="font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant font-medium">
            {syncBusy ? 'Syncing' : 'Sync'}
          </span>
        </div>

        {/* Feed / Mint (Primary — elevated) */}
        <div className="flex flex-col items-center gap-3 mb-6">
          <button
            id="btn-mint"
            onClick={onMint}
            disabled={!canMint || mintBusy}
            className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-primary-container text-on-primary flex items-center justify-center shadow-[0_16px_32px_0_rgba(136,0,222,0.25)] hover:shadow-[0_20px_40px_0_rgba(136,0,222,0.35)] hover:-translate-y-1 active:scale-95 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 relative group"
          >
            <div className="absolute inset-0 rounded-full border-[3px] border-transparent bg-gradient-to-tr from-secondary to-secondary-fixed [mask-image:linear-gradient(#fff,transparent)] opacity-0 group-hover:opacity-100 transition-opacity" />
            <span
              className="material-symbols-outlined text-4xl relative z-10"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              {mintBusy ? 'hourglass_empty' : hasMinted ? 'check_circle' : 'pets'}
            </span>
          </button>
          <span className="font-label text-sm uppercase tracking-[0.05em] text-primary font-bold">
            {mintBusy ? 'Minting…' : hasMinted ? 'Minted' : 'Mint'}
          </span>
        </div>

        {/* Claim / Refresh */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <button
              id="btn-claim"
              onClick={onClaim}
              className="w-16 h-16 rounded-full bg-surface-container-highest text-on-surface flex items-center justify-center hover:bg-surface-dim transition-colors shadow-[0_8px_16px_0_rgba(45,47,49,0.06)] active:scale-95 duration-200"
            >
              <span className="material-symbols-outlined text-2xl">redeem</span>
            </button>
            {/* Neon Pip — show if wallet connected */}
            {walletAddress && (
              <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-tertiary rounded-full border-2 border-background shadow-sm" />
            )}
          </div>
          <span className="font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant font-medium">
            Claim
          </span>
        </div>
      </div>

      {/* Wallet hint */}
      {!walletAddress && (
        <p className="mt-8 text-center text-sm text-on-surface-variant font-body max-w-xs">
          Connect your wallet in <strong>Settings</strong> to mint your personal MiniMonster.
        </p>
      )}
    </main>
  );
}
