import React from 'react';

function formatAddress(address) {
  if (!address) return 'Not connected';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function ToggleRow({ id, label, description, checked, onChange }) {
  return (
    <div className="flex justify-between items-center py-2">
      <div>
        <h4 className="font-headline text-base font-medium text-on-surface">{label}</h4>
        {description && (
          <p className="font-body text-sm text-on-surface-variant mt-1">{description}</p>
        )}
      </div>
      <div className="relative inline-block w-12 mr-2 align-middle select-none">
        <input
          type="checkbox"
          id={id}
          checked={checked}
          onChange={onChange}
          className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer border-surface-container-high transition-all duration-200 ease-in-out z-10"
          style={{ top: 0, left: checked ? '1.5rem' : 0 }}
        />
        <label
          htmlFor={id}
          className={`toggle-label block overflow-hidden h-6 rounded-full cursor-pointer transition-colors duration-200 ${checked ? 'bg-primary' : 'bg-surface-container-high'}`}
        />
      </div>
    </div>
  );
}

function ActionRow({ label, icon, destructive, onClick, disabled, busy }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full flex justify-between items-center py-3 group disabled:opacity-40 disabled:cursor-not-allowed"
    >
      <div className="text-left">
        <h4 className={`font-headline text-base font-medium transition-colors ${destructive ? 'text-error group-hover:text-error-dim' : 'text-on-surface group-hover:text-primary'}`}>
          {busy ? `${label}…` : label}
        </h4>
      </div>
      <span
        className={`material-symbols-outlined transition-colors ${destructive ? 'text-error group-hover:text-error-dim' : 'text-on-surface-variant group-hover:text-primary'}`}
      >
        {busy ? 'hourglass_empty' : icon}
      </span>
    </button>
  );
}

export default function SettingsScreen({
  walletAddress, walletChainId, walletBalance, isMiniPay,
  hasMinted, activeTokenId, nextTokenId, contractAddress,
  walletBusy, mintBusy, syncBusy, chainOk, walletMessage, analysisReason,
  onConnect, onSwitchNetwork, onRefreshContract, onMint, onSync,
  sfxEnabled, bgmEnabled, onToggleSfx, onToggleBgm,
  presets, currentKey, onChoosePreset,
}) {
  const EXPECTED_CHAIN_ID = Number(import.meta.env.VITE_CHAIN_ID || 44787);

  return (
    <main className="max-w-3xl mx-auto px-6 pt-24 pb-32 mt-4 space-y-6">
      {/* Page Title */}
      <div>
        <h2 className="font-headline text-3xl font-bold tracking-[-0.02em] text-primary">Settings</h2>
        <p className="font-body text-on-surface-variant mt-2">Manage your wallet and app preferences.</p>
      </div>

      {/* Wallet Card */}
      <section className="bg-surface-container-lowest rounded-xl p-6 shadow-[0_8px_32px_0_rgba(45,47,49,0.03)] transition-colors duration-300 hover:bg-surface-bright">
        {/* Progress Pulse */}
        <div className="h-[2px] w-full bg-gradient-to-r from-primary to-primary-container rounded-full mb-6" />

        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 bg-primary-container rounded-full text-on-primary-container flex items-center justify-center">
            <span className="material-symbols-outlined">account_balance_wallet</span>
          </div>
          <h3 className="font-headline text-xl font-bold tracking-[-0.02em] text-on-surface">Wallet</h3>
          {isMiniPay && (
            <span className="ml-auto bg-secondary-container text-on-secondary-container text-xs font-label uppercase tracking-[0.05em] px-3 py-1 rounded-full font-bold">
              MiniPay
            </span>
          )}
        </div>

        {/* Info rows */}
        <div className="space-y-2 mb-5">
          {[
            ['Address', formatAddress(walletAddress)],
            ['Chain ID', walletChainId || 'Not connected'],
            ['Expected', EXPECTED_CHAIN_ID],
            ['Balance', walletBalance ? `${walletBalance} CELO` : '--'],
            ['Contract', contractAddress ? formatAddress(contractAddress) : 'Not set'],
            ['Mint status', hasMinted == null ? '--' : hasMinted ? 'Minted ✓' : 'Not minted'],
            ['Active token', activeTokenId || '--'],
            ['Network', chainOk ? '✓ Celo Sepolia' : '⚠ Wrong network'],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between items-center py-2 border-b border-outline-variant/10 last:border-0">
              <span className="font-label text-xs uppercase tracking-[0.05em] text-on-surface-variant">{label}</span>
              <span className="font-body text-sm font-medium text-on-surface text-right">{value}</span>
            </div>
          ))}
        </div>

        <div className="space-y-1">
          <ActionRow
            label={walletBusy ? 'Connecting' : walletAddress ? 'Reconnect Wallet' : 'Connect Wallet'}
            icon="link"
            onClick={onConnect}
            disabled={walletBusy}
            busy={walletBusy && !walletAddress}
          />
          <ActionRow
            label={chainOk ? 'On Celo Sepolia ✓' : 'Switch to Celo Sepolia'}
            icon="swap_horiz"
            onClick={onSwitchNetwork}
            disabled={walletBusy || chainOk}
            busy={walletBusy && !chainOk}
          />
          <ActionRow
            label="Refresh contract state"
            icon="refresh"
            onClick={onRefreshContract}
            disabled={!walletAddress || !contractAddress}
          />
        </div>
      </section>

      {/* On-Chain Actions Card */}
      <section className="bg-surface-container-lowest rounded-xl p-6 shadow-[0_8px_32px_0_rgba(45,47,49,0.03)] transition-colors duration-300 hover:bg-surface-bright">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 bg-secondary-container rounded-full text-on-secondary-container flex items-center justify-center">
            <span className="material-symbols-outlined">token</span>
          </div>
          <h3 className="font-headline text-xl font-bold tracking-[-0.02em] text-on-surface">On-Chain</h3>
        </div>

        <div className="space-y-1">
          <ActionRow
            label="Mint Monster"
            icon="pets"
            onClick={onMint}
            disabled={!walletAddress || !contractAddress || mintBusy || !chainOk || hasMinted === true}
            busy={mintBusy}
          />
          <ActionRow
            label="Sync On-Chain"
            icon="sync"
            onClick={onSync}
            disabled={!walletAddress || !contractAddress || syncBusy || !chainOk || !activeTokenId}
            busy={syncBusy}
          />
        </div>

        {nextTokenId ? (
          <p className="text-xs text-on-surface-variant mt-3">Next token ID on contract: #{nextTokenId}</p>
        ) : null}
      </section>

      {/* Demo Presets Card */}
      <section className="bg-surface-container-lowest rounded-xl p-6 shadow-[0_8px_32px_0_rgba(45,47,49,0.03)] transition-colors duration-300 hover:bg-surface-bright">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 bg-tertiary-container rounded-full text-on-tertiary-container flex items-center justify-center">
            <span className="material-symbols-outlined">science</span>
          </div>
          <h3 className="font-headline text-xl font-bold tracking-[-0.02em] text-on-surface">Demo Presets</h3>
        </div>

        <p className="text-sm text-on-surface-variant mb-4 font-body">
          {walletAddress
            ? 'Presets are locked while using your real wallet.'
            : 'Choose a demo wallet profile to preview monster evolution.'}
        </p>

        <div className="space-y-2">
          {Object.entries(presets || {}).map(([key, preset]) => (
            <button
              key={key}
              id={`preset-${key}`}
              onClick={() => onChoosePreset(key)}
              disabled={Boolean(walletAddress)}
              className={`w-full flex justify-between items-center py-3 px-4 rounded-xl transition-colors font-body text-sm disabled:opacity-40 disabled:cursor-not-allowed ${
                currentKey === key
                  ? 'bg-gradient-to-r from-primary/10 to-primary-container/20 text-primary border border-primary/20'
                  : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
              }`}
            >
              <span className="font-medium">{preset.label}</span>
              {currentKey === key && (
                <span className="material-symbols-outlined text-primary text-base">check_circle</span>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Audio Card */}
      <section className="bg-surface-container-lowest rounded-xl p-6 shadow-[0_8px_32px_0_rgba(45,47,49,0.03)] transition-colors duration-300 hover:bg-surface-bright">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 bg-secondary-container rounded-full text-on-secondary-container flex items-center justify-center">
            <span className="material-symbols-outlined">volume_up</span>
          </div>
          <h3 className="font-headline text-xl font-bold tracking-[-0.02em] text-on-surface">Audio</h3>
        </div>
        <div className="space-y-3">
          <ToggleRow
            id="sfx-toggle"
            label="Sound Effects"
            description="Interface clicks and swooshes."
            checked={sfxEnabled}
            onChange={onToggleSfx}
          />
          <ToggleRow
            id="bgm-toggle"
            label="Background Music"
            description="Ambient track in menus."
            checked={bgmEnabled}
            onChange={onToggleBgm}
          />
        </div>
      </section>

      {/* Messages */}
      {(walletMessage || analysisReason) && (
        <div className="bg-surface-container-low rounded-xl px-5 py-4 text-sm font-body text-on-surface-variant space-y-1">
          {walletMessage && <p>💬 {walletMessage}</p>}
          {analysisReason && <p>ℹ️ Fallback: {analysisReason}</p>}
        </div>
      )}
    </main>
  );
}
