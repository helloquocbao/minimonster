import React, { useState } from 'react';
import BeerCatchGame from '../components/BeerCatchGame';


export default function HomeScreen({
  monster, stats, walletAddress, hasMinted, activeTokenId,
  loading, mintBusy, syncBusy, isMiniPay, contractAddress,
  onSync, onMint, onClaim, chainOk,
  character, stageSuffix, imageLocalUrl, canonicalRenderUrl,
  level, mood // Re-added missing props
}) {
  const canMint = walletAddress && contractAddress && !mintBusy && chainOk && hasMinted === false;
  const canSync = walletAddress && !syncBusy && chainOk;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isVariantInfoOpen, setIsVariantInfoOpen] = useState(false);

  // Mini Games State
  const [isGameModalOpen, setIsGameModalOpen] = useState(false);
  const [monsterReact, setMonsterReact] = useState(false); // For poke

  const pokeMonster = () => {
    setMonsterReact(true);
    setTimeout(() => setMonsterReact(false), 1000);
  };

  const currentStage = stageSuffix.startsWith('3') ? 3 : Number(stageSuffix);
  const isMintReady = currentStage >= 3;

  const formatNumber = (num) => {
    if (!num) return '0';
    if (num >= 1000000000) return (num / 1000000000).toFixed(1).replace(/\.0$/, '') + 'B+';
    if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M+';
    if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K+';
    return num;
  };

  return (
    <main className="h-[100dvh] w-full flex flex-col items-center justify-between px-6 pt-24 pb-24 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary-container/20 rounded-full blur-[100px] -z-10 pointer-events-none" />

      {/* Dynamic Tagline Above Image */}
      <div className="text-center z-20 mt-2 mb-2">
        <div className='flex items-center gap-x-1'>
          <h2 className="font-headline font-black text-2xl tracking-tight text-on-surface uppercase bg-clip-text text-transparent bg-gradient-to-r from-[#8800de] to-[#c683ff]">
            {hasMinted ? "Eternal Companion" : isMintReady ? "Awakened Spirit" : currentStage === 2 ? "Growing Stronger" : "Nascent Crystal"}
            {/* Info Monster */}

          </h2>
          <button
            id="btn-info"
            onClick={() => setIsModalOpen(true)}
            className="w-6 h-6 rounded-full bg-surface-container-highest text-on-surface flex items-center justify-center hover:bg-surface-dim transition-colors shadow-[0_4px_12px_0_rgba(45,47,49,0.04)] active:scale-95 duration-200"
          >
            <span className="material-symbols-outlined text-xl">info</span>
          </button>

        </div>
        <p className="font-label text-[10px] uppercase tracking-[0.15em] text-on-surface-variant font-bold mt-1">
          {hasMinted ? "Secured on-chain" : isMintReady ? "Ready to be minted" : "Powered by MiniPay"}
        </p>
      </div>

      {/* Spacer removed as text takes space */}

      {/* Monster Stage (Glass Pedestal) */}
      <div className="relative flex-1 w-full flex items-center justify-center my-4 min-h-0 max-h-[50vh]">
        {/* Pedestal shadow */}
        <div className="absolute bottom-2 w-48 max-w-[80%] h-8 bg-surface-container-highest rounded-[100%] opacity-40 blur-md" />

        {/* Pet Character Image */}
        {(!loading) ? (
          <div className="relative w-72 h-72 flex items-center justify-center">
            <img
              src={imageLocalUrl}
              alt={`MiniMonster ${character} Stage ${stageSuffix}`}
              onClick={pokeMonster}
              className={`w-full h-full object-contain relative z-10 drop-shadow-[0_20px_50px_rgba(0,0,0,0.3)] cursor-pointer transition-transform ${monsterReact ? 'scale-[1.6] -translate-y-6' : 'animate-float scale-[1.5]'}`}
              onError={(e) => {
                // Fallback if local image not found
                e.target.onerror = null;
                if (canonicalRenderUrl) {
                  e.target.src = `${canonicalRenderUrl}${canonicalRenderUrl.includes('?') ? '&' : '?'}t=${Date.now()}`;
                } else {
                  e.target.src = '/vite.svg'; // Default placeholder if everything fails
                }
              }}
            />

          </div>
        ) : (
          <div className="relative z-10 w-56 h-56 flex items-center justify-center">
            <div className="text-8xl animate-bounce-slow select-none">
              ⏳
            </div>
          </div>
        )}
      </div>

      {/* Action Row: Sync | Feed (Mint) | Claim */}
      <div className="flex items-end justify-center gap-6 w-full max-w-sm z-20">

        {/* Sync */}
        <div className="flex flex-col items-center gap-2">
          <button
            id="btn-sync"
            onClick={onSync}
            disabled={!canSync || syncBusy}
            className="w-12 h-12 rounded-full bg-surface-container-highest text-on-surface flex items-center justify-center hover:bg-surface-dim transition-colors shadow-[0_4px_12px_0_rgba(45,47,49,0.04)] active:scale-95 duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className={`material-symbols-outlined text-xl ${syncBusy ? 'animate-spin' : ''}`}>sync</span>
          </button>
          <span className="font-label text-[10px] uppercase tracking-[0.05em] text-on-surface-variant font-medium">
            {syncBusy ? 'Syncing' : `${formatNumber(stats?.txCount)} TXS`}
          </span>
        </div>

        {/* Play Mini Games */}
        <div className="flex flex-col items-center gap-2 mb-4">
          <button
            onClick={() => setIsGameModalOpen(true)}
            className="w-20 h-20 rounded-full bg-gradient-to-br from-[#8800de] to-[#c683ff] text-white flex items-center justify-center shadow-[0_8px_24px_0_rgba(136,0,222,0.2)] active:scale-95 transition-all duration-300 relative group hover:shadow-[0_12px_32px_0_rgba(136,0,222,0.3)] hover:-translate-y-1"
          >
            <div className="flex flex-col items-center">
              <span className="material-symbols-outlined text-3xl relative z-10" style={{ fontVariationSettings: "'FILL' 1" }}>
                sports_esports
              </span>
              <span className="text-[8px] font-black uppercase tracking-tighter opacity-80">Stage {currentStage}</span>
            </div>
          </button>
          <span className="font-label text-[11px] uppercase tracking-[0.05em] text-primary font-bold">
            Play Game
          </span>
        </div>

        {/* Mint */}
        <div className="flex flex-col items-center gap-2">
          <button
            id="btn-mint"
            onClick={() => {
              if (hasMinted) return;
              if (!isMintReady) {
                alert("You need to gather more transactions to reach Stage 3 before you can mint your NFT!");
                return;
              }
              if (canMint && !mintBusy) onMint();
            }}
            className={`w-12 h-12 rounded-full bg-surface-container-highest text-on-surface flex items-center justify-center hover:bg-surface-dim transition-colors shadow-[0_4px_12px_0_rgba(45,47,49,0.04)] active:scale-95 duration-200 disabled:opacity-40
            ${(!canMint || mintBusy || !isMintReady) ? 'grayscale cursor-not-allowed' : ''}`}
          >
            <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              {mintBusy ? 'hourglass_empty' : hasMinted ? 'check_circle' : 'pets'}
            </span>
          </button>
          <span className="font-label text-[10px] uppercase tracking-[0.05em] text-on-surface-variant font-medium">
            {mintBusy ? 'Minting' : hasMinted ? 'Minted' : 'Mint'}
          </span>
        </div>


      </div>

      {/* Wallet hint */}
      {!walletAddress && (
        <p className="mt-8 text-center text-sm text-on-surface-variant font-body max-w-xs px-4">
          Connect your wallet in <strong>Settings</strong> to evolve your monster
        </p>
      )}

      {/* Game Modal */}
      {isGameModalOpen && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm p-6" onClick={() => setIsGameModalOpen(false)}>
          <div className="bg-surface-container-lowest rounded-[2rem] p-6 max-w-sm w-full shadow-2xl relative" onClick={e => e.stopPropagation()}>
            <button
              className="absolute top-4 right-4 text-on-surface-variant hover:text-on-surface z-10"
              onClick={() => setIsGameModalOpen(false)}
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <BeerCatchGame onBack={() => setIsGameModalOpen(false)} character={character} stage={currentStage} stageSuffix={stageSuffix} />
          </div>
        </div>
      )}

      {/* Info Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm p-6" onClick={() => { setIsModalOpen(false); setIsVariantInfoOpen(false); }}>
          <div className="bg-surface-container-lowest rounded-[2rem] p-6 max-w-sm w-full shadow-2xl relative" onClick={e => e.stopPropagation()}>
            <button
              className="absolute top-4 right-4 text-on-surface-variant hover:text-on-surface"
              onClick={() => { setIsModalOpen(false); setIsVariantInfoOpen(false); }}
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <h3 className="font-headline font-bold text-xl mb-3 text-on-surface">Current Status</h3>
            <div className="flex flex-wrap gap-2 mb-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high text-on-surface-variant text-[10px] font-label uppercase tracking-[0.1em]">
                <span className={`w-1.5 h-1.5 rounded-full ${hasMinted ? 'bg-primary' : 'bg-secondary'} animate-pulse`} />
                {hasMinted ? `Token #${activeTokenId}` : 'Spirit Companion'}
              </span>
              <span className="bg-surface-container-high text-on-surface-variant rounded-full px-3 py-1 text-[10px] font-label uppercase tracking-[0.05em] font-bold">
                Lv.{level}
              </span>
              <span className="bg-surface-container-high text-on-surface-variant rounded-full px-3 py-1 text-[10px] font-label uppercase tracking-[0.05em]">
                {mood}
              </span>
              <span className="bg-surface-container-high text-on-surface-variant rounded-full px-3 py-1 text-[10px] font-label uppercase tracking-[0.05em]">
                {character.toUpperCase()}
              </span>
            </div>

            <h3 className="font-headline font-bold text-xl mb-4 text-on-surface">Evolution</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-4 bg-surface-container-low p-3 rounded-xl shadow-sm border border-outline-variant/10">
                <img src={`/${character}-stage-1.png`} alt="Stage 1" className={`w-16 h-16 object-contain ${currentStage < 1 ? 'opacity-70 blur-[1px]' : ''}`} />
                <div>
                  <h4 className="font-headline font-bold text-lg text-on-surface flex items-center gap-2">
                    <img src={`/${character}-stage-1.png`} className="w-6 h-6 object-contain" alt="" />
                    Stage 1
                  </h4>
                  <p className="font-body text-sm text-on-surface-variant tracking-wide">Nascent Form (Default)</p>
                </div>
              </div>
              <div className="flex items-center gap-4 bg-surface-container-low p-3 rounded-xl shadow-sm border border-outline-variant/10">
                <img src={`/${character}-stage-2.png`} alt="Stage 2" className={`w-16 h-16 object-contain transition-all duration-300 ${currentStage < 2 ? 'opacity-70 blur-[1.5px]' : ''}`} />
                <div>
                  <h4 className="font-headline font-bold text-lg text-on-surface flex items-center gap-2">
                    <img src={`/${character}-stage-2.png`} className="w-6 h-6 object-contain" alt="" />
                    Stage 2
                  </h4>
                  {currentStage < 2 ? (
                    <p className="font-body text-sm text-on-surface-variant italic">Reach 20 TXs to unlock</p>
                  ) : (
                    <p className="font-body text-sm text-primary tracking-wide">Unlocked!</p>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-2 bg-surface-container-low p-3 rounded-xl shadow-sm border border-outline-variant/10">
                <div className="flex items-center gap-4">
                  <img src={`/${character}-stage-3_${currentStage >= 3 ? stageSuffix.split('_')[1] : '1'}.png`} alt="Stage 3" className={`w-16 h-16 object-contain transition-all duration-300 ${currentStage < 3 ? 'opacity-70 blur-[2px]' : ''}`} />
                  <div>
                    <h4 className="font-headline font-bold text-lg text-on-surface flex items-center gap-2">
                      <img src={`/${character}-stage-3_${currentStage >= 3 ? stageSuffix.split('_')[1] : '1'}.png`} className="w-6 h-6 object-contain" alt="" />
                      Stage 3
                      <button onClick={(e) => { e.stopPropagation(); setIsVariantInfoOpen(!isVariantInfoOpen); }} className="text-secondary hover:text-primary transition-colors flex items-center" aria-label="Variant Info">
                        <span className="material-symbols-outlined text-[16px]">info</span>
                      </button>
                    </h4>
                    {currentStage < 3 ? (
                      <p className="font-body text-sm text-on-surface-variant italic">Reach 40 TXs to evolve</p>
                    ) : (
                      <p className="font-body text-sm text-tertiary tracking-wide font-medium">Ultimate Form</p>
                    )}
                  </div>
                </div>

                {/* Expandable Variants Info */}
                <div className={`overflow-hidden transition-all duration-300 ${isVariantInfoOpen ? 'max-h-40 opacity-100 mt-1' : 'max-h-0 opacity-0'}`}>
                  <div className="pt-2 border-t border-outline-variant/10">
                    <p className="font-body text-[11px] text-on-surface-variant text-center mb-2 px-2">
                      {currentStage >= 3 ? "You have unlocked your true form based on your wallet activity!" : "Stage 3 features 3 mysterious variants depending on your wallet's behavior. Evolve to unlock your true form!"}
                    </p>
                    <div className="flex justify-center items-center gap-4 px-2 mt-2">
                      <img src={`/${character}-stage-3_1.png`} className={`w-12 h-12 object-contain transition-all duration-300 ${currentStage >= 3 ? (stageSuffix.endsWith('_1') ? 'scale-[1.3] drop-shadow-[0_4px_12px_rgba(136,0,222,0.4)] z-10' : 'opacity-50 grayscale') : 'opacity-40 blur-[3px]'}`} alt="Mystery Variant 1" />
                      <img src={`/${character}-stage-3_2.png`} className={`w-12 h-12 object-contain transition-all duration-300 ${currentStage >= 3 ? (stageSuffix.endsWith('_2') ? 'scale-[1.3] drop-shadow-[0_4px_12px_rgba(136,0,222,0.4)] z-10' : 'opacity-50 grayscale') : 'opacity-40 blur-[3px]'}`} alt="Mystery Variant 2" />
                      <img src={`/${character}-stage-3_3.png`} className={`w-12 h-12 object-contain transition-all duration-300 ${currentStage >= 3 ? (stageSuffix.endsWith('_3') ? 'scale-[1.3] drop-shadow-[0_4px_12px_rgba(136,0,222,0.4)] z-10' : 'opacity-50 grayscale') : 'opacity-40 blur-[3px]'}`} alt="Mystery Variant 3" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
