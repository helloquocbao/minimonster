import React, { useEffect, useMemo, useState } from 'react';
import { createPublicClient, createWalletClient, custom, formatEther, getAddress, http } from 'viem';
import { celoSepolia } from 'viem/chains';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787';
const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';
const ENABLE_MINIPAY = import.meta.env.VITE_ENABLE_MINIPAY !== 'false';
const EXPECTED_CHAIN_ID = Number(import.meta.env.VITE_CHAIN_ID || 11142220);
const EXPECTED_CHAIN_HEX = `0x${EXPECTED_CHAIN_ID.toString(16)}`;
const PREVIEW_TOKEN_ID = 12;

const FALLBACK_PRESETS = {
  casual: {
    label: 'Casual Sender',
    wallet: '0xCasualWallet',
    stats: { txCount: 8, totalVolume: 72, transferCount: 6, defiCount: 1, rewardCount: 1, activeDays: 3 },
  },
  trader: {
    label: 'DeFi Degen',
    wallet: '0xDefiWallet',
    stats: { txCount: 34, totalVolume: 860, transferCount: 8, defiCount: 21, rewardCount: 5, activeDays: 12 },
  },
  whale: {
    label: 'Power User',
    wallet: '0xPowerWallet',
    stats: { txCount: 58, totalVolume: 2350, transferCount: 24, defiCount: 20, rewardCount: 14, activeDays: 18 },
  },
};

const miniMonsterAbi = [
  {
    type: 'function',
    name: 'hasMinted',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    type: 'function',
    name: 'nextTokenId',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'activeTokenOf',
    stateMutability: 'view',
    inputs: [{ name: 'owner', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'mintMonster',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'to', type: 'address' }],
    outputs: [{ name: 'tokenId', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'syncMonsterWithSignature',
    stateMutability: 'nonpayable',
    inputs: [
      {
        name: 'payload',
        type: 'tuple',
        components: [
          { name: 'tokenId', type: 'uint256' },
          { name: 'level', type: 'uint32' },
          { name: 'stage', type: 'uint8' },
          { name: 'monsterType', type: 'uint8' },
          { name: 'mood', type: 'uint8' },
          { name: 'traitFlags', type: 'uint32' },
          { name: 'nonce', type: 'uint256' },
          { name: 'deadline', type: 'uint256' },
        ],
      },
      { name: 'signature', type: 'bytes' },
    ],
    outputs: [],
  },
];

function getInjectedProvider() {
  if (typeof window === 'undefined') return null;
  return window.ethereum || null;
}

function formatAddress(address) {
  if (!address) return 'Chưa kết nối';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function toUiType(type) {
  const value = String(type || 'Blue').toLowerCase();
  if (value.includes('purple')) return 'defi';
  if (value.includes('gold')) return 'reward';
  return 'transfer';
}

function decodeTraits(traitFlags = 0) {
  const items = [];
  if (traitFlags & (1 << 0)) items.push('🦄 Purple Horn');
  if (traitFlags & (1 << 1)) items.push('💧 Blue Tail');
  if (traitFlags & (1 << 2)) items.push('✨ Golden Aura');
  if (traitFlags & (1 << 3)) items.push('🪽 Arc Wings');
  if (traitFlags & (1 << 4)) items.push('🌈 Rainbow Pattern');
  return items.length ? items : ['No item yet — keep transacting'];
}

function evolutionFromStage(stage = 1, monsterType = 'Blue') {
  const stages = [];
  for (let i = 1; i <= Math.max(1, stage); i += 1) stages.push(`Stage ${i}`);
  stages.push(`${String(monsterType).toUpperCase()} DNA`);
  return stages;
}

function MonsterImage({ renderUrl, mood }) {
  if (renderUrl) {
    return <img className="monster-image" src={`${renderUrl}?t=${Date.now()}`} alt="MiniMonster render" />;
  }

  return <div className="monster-placeholder">{mood}</div>;
}

async function ensureCeloSepoliaNetwork(provider) {
  const chainId = await provider.request({ method: 'eth_chainId' });
  if (chainId?.toLowerCase() === EXPECTED_CHAIN_HEX.toLowerCase()) return;

  try {
    await provider.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: EXPECTED_CHAIN_HEX }],
    });
  } catch (error) {
    if (error?.code !== 4902) throw error;

    await provider.request({
      method: 'wallet_addEthereumChain',
      params: [
        {
          chainId: EXPECTED_CHAIN_HEX,
          chainName: 'Celo Sepolia',
          nativeCurrency: {
            name: 'CELO',
            symbol: 'CELO',
            decimals: 18,
          },
          rpcUrls: ['https://forno.celo-sepolia.celo-testnet.org'],
          blockExplorerUrls: ['https://celo-sepolia.blockscout.com'],
        },
      ],
    });
  }
}

function App() {
  const [presets, setPresets] = useState(FALLBACK_PRESETS);
  const [currentKey, setCurrentKey] = useState('casual');
  const [stats, setStats] = useState(FALLBACK_PRESETS.casual.stats);
  const [monster, setMonster] = useState(null);
  const [renderUrl, setRenderUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [walletChainId, setWalletChainId] = useState('');
  const [isMiniPay, setIsMiniPay] = useState(false);
  const [walletMessage, setWalletMessage] = useState('');
  const [walletBusy, setWalletBusy] = useState(false);
  const [walletBalance, setWalletBalance] = useState('');
  const [hasMinted, setHasMinted] = useState(null);
  const [nextTokenId, setNextTokenId] = useState(null);
  const [activeTokenId, setActiveTokenId] = useState(0);
  const [mintBusy, setMintBusy] = useState(false);
  const [syncBusy, setSyncBusy] = useState(false);
  const [analysisSource, setAnalysisSource] = useState('preset');
  const [analysisReason, setAnalysisReason] = useState('');

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      try {
        const res = await fetch(`${API_BASE_URL}/presets`);
        if (!res.ok) throw new Error('Không tải được presets từ backend');
        const data = await res.json();
        if (!mounted) return;
        setPresets(data);
        setCurrentKey('casual');
        setStats(data.casual?.stats || FALLBACK_PRESETS.casual.stats);
      } catch {
        if (!mounted) return;
        setPresets(FALLBACK_PRESETS);
        setStats(FALLBACK_PRESETS.casual.stats);
      }
    }

    const provider = getInjectedProvider();
    setIsMiniPay(Boolean(provider?.isMiniPay));

    bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    syncPreview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentKey, walletAddress, activeTokenId]);

  useEffect(() => {
    const provider = getInjectedProvider();
    if (!provider?.on) return undefined;

    const handleAccountsChanged = (accounts) => {
      const address = accounts?.[0] ? getAddress(accounts[0]) : '';
      setWalletAddress(address);
      if (!address) {
        setWalletBalance('');
        setHasMinted(null);
        setActiveTokenId(0);
      }
    };

    const handleChainChanged = (chainId) => {
      setWalletChainId(chainId || '');
    };

    provider.on('accountsChanged', handleAccountsChanged);
    provider.on('chainChanged', handleChainChanged);

    return () => {
      if (provider.removeListener) {
        provider.removeListener('accountsChanged', handleAccountsChanged);
        provider.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, []);

  useEffect(() => {
    if (!walletAddress) return;
    refreshContractState(walletAddress);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walletAddress, walletChainId]);

  async function syncPreview() {
    setLoading(true);
    setError('');
    try {
      const tokenIdForPreview = activeTokenId || PREVIEW_TOKEN_ID;
      const body = walletAddress
        ? { wallet: walletAddress }
        : { preset: currentKey, stats };

      const res = await fetch(`${API_BASE_URL}/sync-preview/${tokenIdForPreview}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('Backend sync preview lỗi');
      const data = await res.json();
      setRenderUrl(data.renderUrl);
      setMonster(data.monster);
      if (data.stats) setStats(data.stats);
      setAnalysisSource(data.source || 'preset');
      setAnalysisReason(data.fallbackReason || '');

      const analyzeRes = await fetch(`${API_BASE_URL}/analyze-wallet`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!analyzeRes.ok) throw new Error('Backend analyze lỗi');
      const analyzeData = await analyzeRes.json();
      setMonster(analyzeData.monster);
      if (analyzeData.stats) setStats(analyzeData.stats);
      setAnalysisSource(analyzeData.source || data.source || 'preset');
      setAnalysisReason(analyzeData.fallbackReason || data.fallbackReason || '');
    } catch (err) {
      setError(err.message || 'Không kết nối được backend');
    } finally {
      setLoading(false);
    }
  }

  async function connectWallet() {
    const provider = getInjectedProvider();
    if (!provider) {
      setWalletMessage('Không thấy injected wallet. Mở app này trong MiniPay hoặc ví có window.ethereum.');
      return;
    }

    setWalletBusy(true);
    setWalletMessage('');
    try {
      const accounts = await provider.request({ method: 'eth_requestAccounts', params: [] });
      const chainId = await provider.request({ method: 'eth_chainId' });
      const address = accounts?.[0] ? getAddress(accounts[0]) : '';
      setWalletAddress(address);
      setWalletChainId(chainId || '');
      setIsMiniPay(Boolean(provider.isMiniPay));
      setWalletMessage(provider.isMiniPay ? 'Đã kết nối MiniPay wallet.' : 'Đã kết nối injected wallet.');
    } catch (err) {
      setWalletMessage(err?.message || 'Không kết nối được wallet.');
    } finally {
      setWalletBusy(false);
    }
  }

  async function switchToCeloSepolia() {
    const provider = getInjectedProvider();
    if (!provider) {
      setWalletMessage('Không có wallet để switch network.');
      return;
    }

    setWalletBusy(true);
    setWalletMessage('');
    try {
      await ensureCeloSepoliaNetwork(provider);
      const chainId = await provider.request({ method: 'eth_chainId' });
      setWalletChainId(chainId || '');
      setWalletMessage('Đã chuyển sang Celo Sepolia.');
    } catch (err) {
      setWalletMessage(err?.message || 'Không switch được sang Celo Sepolia.');
    } finally {
      setWalletBusy(false);
    }
  }

  async function refreshContractState(address = walletAddress) {
    if (!CONTRACT_ADDRESS || !address) return;

    try {
      const publicClient = createPublicClient({
        chain: celoSepolia,
        transport: http(celoSepolia.rpcUrls.default.http[0]),
      });

      const [minted, nextId, balanceWei, activeToken] = await Promise.all([
        publicClient.readContract({
          address: CONTRACT_ADDRESS,
          abi: miniMonsterAbi,
          functionName: 'hasMinted',
          args: [address],
        }),
        publicClient.readContract({
          address: CONTRACT_ADDRESS,
          abi: miniMonsterAbi,
          functionName: 'nextTokenId',
        }),
        publicClient.getBalance({ address }),
        publicClient.readContract({
          address: CONTRACT_ADDRESS,
          abi: miniMonsterAbi,
          functionName: 'activeTokenOf',
          args: [address],
        }),
      ]);

      setHasMinted(Boolean(minted));
      setNextTokenId(Number(nextId));
      setWalletBalance(Number(formatEther(balanceWei)).toFixed(4));
      setActiveTokenId(Number(activeToken));
    } catch (err) {
      setWalletMessage(`Không đọc được contract state: ${err?.shortMessage || err?.message || 'unknown error'}`);
    }
  }

  async function mintViaMiniPay() {
    const provider = getInjectedProvider();
    if (!provider || !walletAddress || !CONTRACT_ADDRESS) {
      setWalletMessage('Thiếu wallet hoặc contract address để mint.');
      return;
    }

    setMintBusy(true);
    setWalletMessage('');
    try {
      await ensureCeloSepoliaNetwork(provider);
      const walletClient = createWalletClient({
        account: walletAddress,
        chain: celoSepolia,
        transport: custom(provider),
      });

      const hash = await walletClient.writeContract({
        address: CONTRACT_ADDRESS,
        abi: miniMonsterAbi,
        functionName: 'mintMonster',
        args: [walletAddress],
        chain: celoSepolia,
        account: walletAddress,
      });

      setWalletMessage(`Đã gửi tx mint: ${hash}`);
      await refreshContractState(walletAddress);
      await syncPreview();
    } catch (err) {
      setWalletMessage(err?.shortMessage || err?.message || 'Mint thất bại.');
    } finally {
      setMintBusy(false);
    }
  }

  async function syncOnchain() {
    const provider = getInjectedProvider();
    if (!provider || !walletAddress || !CONTRACT_ADDRESS || !activeTokenId) {
      setWalletMessage('Cần connect wallet, set contract address và có monster trước khi sync.');
      return;
    }

    setSyncBusy(true);
    setWalletMessage('');
    try {
      await ensureCeloSepoliaNetwork(provider);
      const walletClient = createWalletClient({
        account: walletAddress,
        chain: celoSepolia,
        transport: custom(provider),
      });

      const res = await fetch(`${API_BASE_URL}/prepare-sync/${activeTokenId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet: walletAddress }),
      });
      if (!res.ok) throw new Error('Backend chưa chuẩn bị được signed payload');
      const data = await res.json();

      const hash = await walletClient.writeContract({
        address: CONTRACT_ADDRESS,
        abi: miniMonsterAbi,
        functionName: 'syncMonsterWithSignature',
        args: [data.payload, data.signature],
        chain: celoSepolia,
        account: walletAddress,
      });

      setWalletMessage(`Đã gửi tx sync: ${hash}`);
      setRenderUrl(data.renderUrl);
      setMonster(data.monster);
      if (data.stats) setStats(data.stats);
      setAnalysisSource(data.source || 'wallet');
      setAnalysisReason(data.fallbackReason || '');
      await refreshContractState(walletAddress);
    } catch (err) {
      setWalletMessage(err?.shortMessage || err?.message || 'Sync on-chain thất bại.');
    } finally {
      setSyncBusy(false);
    }
  }

  const choosePreset = (key) => {
    setCurrentKey(key);
    setStats(JSON.parse(JSON.stringify(presets[key].stats)));
    setAnalysisSource('preset');
    setAnalysisReason('');
  };

  const mutate = (kind) => {
    setStats((prev) => {
      const next = { ...prev };
      next.txCount += 1;
      next.totalVolume += kind === 'defi' ? 60 : kind === 'reward' ? 25 : 15;
      next.activeDays = Math.max(next.activeDays, 1);
      if (kind === 'transfer') next.transferCount += 1;
      if (kind === 'defi') next.defiCount += 1;
      if (kind === 'reward') next.rewardCount += 1;
      return next;
    });
      setAnalysisSource('manual');
      setAnalysisReason('');
  };

  const dominantType = useMemo(() => toUiType(monster?.monsterType), [monster]);
  const mood = monster?.mood || 'Loading';
  const level = monster?.level || 1;
  const stage = monster?.stage || 1;
  const items = decodeTraits(monster?.traitFlags || 0);
  const evolution = evolutionFromStage(stage, monster?.monsterType || 'Blue');
  const summary = `Level ${level} · ${mood} mood · ${monster?.monsterType || 'Blue'} dominant wallet DNA`;
  const chainOk = walletChainId?.toLowerCase() === EXPECTED_CHAIN_HEX.toLowerCase();
  const sourceLabel =
    analysisSource === 'blockscout'
      ? 'Live wallet activity'
      : analysisSource === 'fallback-preset'
        ? 'Fallback preset'
        : analysisSource === 'provided-stats'
          ? 'Provided stats'
          : analysisSource === 'manual'
            ? 'Manual demo edits'
            : 'Preset demo';

  return (
    <div className="mobile-app">
      <header className="topbar">
        <div>
          <p className="eyebrow">MiniPay x Celo</p>
          <h1>MiniMonster</h1>
          <p className="muted subtitle">Mini app MVP: wallet-based monster evolution on Celo Sepolia.</p>
        </div>
        <div className="status-pill">{loading ? 'Syncing…' : `${mood} · Lv.${level}`}</div>
      </header>

      <section className="card section-card wallet-card">
        <div className="section-head">
          <div>
            <p className="eyebrow">MiniPay readiness</p>
            <h3>Wallet & network</h3>
          </div>
          <span className={`mini-badge ${isMiniPay ? 'ok' : 'idle'}`}>{isMiniPay && ENABLE_MINIPAY ? 'MiniPay detected' : 'Injected wallet'}</span>
        </div>

        <div className="wallet-grid">
          <div className="stat-row"><span>Wallet</span><strong>{formatAddress(walletAddress)}</strong></div>
          <div className="stat-row"><span>Chain</span><strong>{walletChainId || 'Chưa kết nối'}</strong></div>
          <div className="stat-row"><span>Expected</span><strong>{EXPECTED_CHAIN_ID}</strong></div>
          <div className="stat-row"><span>Balance</span><strong>{walletBalance ? `${walletBalance} CELO` : '--'}</strong></div>
          <div className="stat-row"><span>Contract</span><strong>{CONTRACT_ADDRESS ? formatAddress(CONTRACT_ADDRESS) : 'Chưa set env'}</strong></div>
          <div className="stat-row"><span>Mint status</span><strong>{hasMinted == null ? '--' : hasMinted ? 'Minted' : 'Not minted'}</strong></div>
          <div className="stat-row"><span>Active token</span><strong>{activeTokenId || '--'}</strong></div>
          <div className="stat-row"><span>Analysis source</span><strong>{sourceLabel}</strong></div>
        </div>

        <div className="actions wallet-actions">
          <button className="ghost" onClick={connectWallet} disabled={walletBusy}>{walletBusy ? 'Connecting…' : 'Connect wallet'}</button>
          <button className="ghost" onClick={switchToCeloSepolia} disabled={walletBusy}>{chainOk ? 'On Sepolia' : 'Switch Sepolia'}</button>
          <button className="ghost" onClick={() => refreshContractState()} disabled={!walletAddress || !CONTRACT_ADDRESS}>Refresh contract</button>
        </div>

        <div className="actions wallet-actions">
          <button className="primary" onClick={mintViaMiniPay} disabled={!walletAddress || !CONTRACT_ADDRESS || mintBusy || !chainOk || hasMinted === true}>
            {mintBusy ? 'Submitting mint…' : 'Mint monster'}
          </button>
          <button className="primary" onClick={syncOnchain} disabled={!walletAddress || !CONTRACT_ADDRESS || syncBusy || !chainOk || !activeTokenId}>
            {syncBusy ? 'Submitting sync…' : 'Sync on-chain'}
          </button>
        </div>

        <p className="helper-text">
          Nếu đã connect ví, backend sẽ ưu tiên lấy activity thật của ví đó qua Celo Sepolia explorer; không lấy được mới fallback sang preset demo.
        </p>
        {analysisReason ? <p className="muted wallet-message">Fallback reason: {analysisReason}</p> : null}
        {walletMessage ? <p className="muted wallet-message">{walletMessage}</p> : null}
      </section>

      <section className="monster-card card">
        <div>
          <p className="eyebrow">On-chain companion</p>
          <h2>{walletAddress ? 'Connected Wallet Monster' : presets[currentKey]?.label || 'MiniMonster'} Monster</h2>
          <p className="muted">{summary}</p>
          {error ? <p className="error-text">{error}</p> : null}
          {nextTokenId ? <p className="muted helper-text">Next token id on contract: #{nextTokenId}</p> : null}
        </div>

        <div className="monster-stage compact backend-stage" data-type={dominantType}>
          <MonsterImage renderUrl={renderUrl} mood={mood} />
        </div>
      </section>

      <section className="card section-card">
        <h3>Chọn ví mẫu</h3>
        <div className="preset-list mobile-preset-list">
          {Object.entries(presets).map(([key, preset]) => (
            <button
              key={key}
              className={`preset-btn ${currentKey === key ? 'active' : ''}`}
              onClick={() => choosePreset(key)}
              disabled={Boolean(walletAddress)}
            >
              {preset.label}
            </button>
          ))}
        </div>
        {walletAddress ? <p className="helper-text">Đang dùng activity thật từ ví đã connect, nên preset demo tạm khóa.</p> : null}
      </section>

      <section className="card section-card">
        <h3>Thêm hoạt động</h3>
        <div className="actions mobile-actions">
          <button className="ghost" onClick={() => mutate('transfer')} disabled={Boolean(walletAddress)}>Transfer</button>
          <button className="ghost" onClick={() => mutate('defi')} disabled={Boolean(walletAddress)}>DeFi</button>
          <button className="ghost" onClick={() => mutate('reward')} disabled={Boolean(walletAddress)}>Reward</button>
        </div>
        {walletAddress ? <p className="helper-text">Manual demo edits bị khóa khi đang phân tích ví thật.</p> : null}
      </section>

      <section className="stats-grid">
        <div className="card section-card">
          <h3>Wallet DNA</h3>
          <div className="stats">
            {[
              ['Tx count', stats.txCount],
              ['Total volume', `${stats.totalVolume} CELO`],
              ['Transfer', stats.transferCount],
              ['DeFi / Trade', stats.defiCount],
              ['Reward / Other', stats.rewardCount],
              ['Active days', stats.activeDays],
              ['Dominant', monster?.monsterType || 'Blue'],
              ['Level', level],
              ['Mood', mood],
            ].map(([label, value]) => (
              <div className="stat-row" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="card section-card">
          <h3>Evolution</h3>
          <div className="badge-row">
            {evolution.map((item) => (
              <span className="badge" key={item}>{item}</span>
            ))}
          </div>
        </div>

        <div className="card section-card">
          <h3>Items</h3>
          <div className="item-list">
            {items.length === 1 && items[0].startsWith('No item') ? (
              <p className="empty">{items[0]}</p>
            ) : (
              items.map((item) => <span className="item" key={item}>{item}</span>)
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default App;
