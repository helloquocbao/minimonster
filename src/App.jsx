import React, { useEffect, useState } from 'react';
import { createPublicClient, createWalletClient, custom, formatEther, getAddress, http } from 'viem';
import { celoSepolia } from 'viem/chains';
import TopBar from './components/TopBar';
import BottomNav from './components/BottomNav';
import HomeScreen from './screens/HomeScreen';
import HistoryScreen from './screens/HistoryScreen';
import ProfileScreen from './screens/ProfileScreen';
import SettingsScreen from './screens/SettingsScreen';

// ─── Config ────────────────────────────────────────────────────────────────────
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787';
const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';
const ENABLE_MINIPAY = import.meta.env.VITE_ENABLE_MINIPAY !== 'false';
const EXPECTED_CHAIN_ID = Number(import.meta.env.VITE_CHAIN_ID || 44787);
const EXPECTED_CHAIN_HEX = `0x${EXPECTED_CHAIN_ID.toString(16)}`;
const PREVIEW_TOKEN_ID = 12;

// ─── Fallback presets ──────────────────────────────────────────────────────────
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

// ─── ABI ───────────────────────────────────────────────────────────────────────
const miniMonsterAbi = [
  {
    type: 'function', name: 'hasMinted', stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    type: 'function', name: 'nextTokenId', stateMutability: 'view',
    inputs: [], outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function', name: 'activeTokenOf', stateMutability: 'view',
    inputs: [{ name: 'owner', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function', name: 'mintMonster', stateMutability: 'nonpayable',
    inputs: [{ name: 'to', type: 'address' }],
    outputs: [{ name: 'tokenId', type: 'uint256' }],
  },
  {
    type: 'function', name: 'syncMonsterWithSignature', stateMutability: 'nonpayable',
    inputs: [
      {
        name: 'payload', type: 'tuple',
        components: [
          { name: 'tokenId', type: 'uint256' }, { name: 'level', type: 'uint32' },
          { name: 'stage', type: 'uint8' }, { name: 'monsterType', type: 'uint8' },
          { name: 'mood', type: 'uint8' }, { name: 'traitFlags', type: 'uint32' },
          { name: 'nonce', type: 'uint256' }, { name: 'deadline', type: 'uint256' },
        ],
      },
      { name: 'signature', type: 'bytes' },
    ],
    outputs: [],
  },
];

// ─── Helpers ───────────────────────────────────────────────────────────────────
function getInjectedProvider() {
  if (typeof window === 'undefined') return null;
  return window.ethereum || null;
}

async function ensureCeloSepoliaNetwork(provider) {
  const chainId = await provider.request({ method: 'eth_chainId' });
  if (chainId?.toLowerCase() === EXPECTED_CHAIN_HEX.toLowerCase()) return;
  try {
    await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: EXPECTED_CHAIN_HEX }] });
  } catch (error) {
    if (error?.code !== 4902) throw error;
    await provider.request({
      method: 'wallet_addEthereumChain',
      params: [{
        chainId: EXPECTED_CHAIN_HEX,
        chainName: 'Celo Sepolia',
        nativeCurrency: { name: 'CELO', symbol: 'CELO', decimals: 18 },
        rpcUrls: ['https://forno.celo-sepolia.celo-testnet.org'],
        blockExplorerUrls: ['https://celo-sepolia.blockscout.com'],
      }],
    });
  }
}

// ─── App ────────────────────────────────────────────────────────────────────────
function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState('home');

  // Core state
  const [presets, setPresets] = useState(FALLBACK_PRESETS);
  const [currentKey, setCurrentKey] = useState('casual');
  const [stats, setStats] = useState(FALLBACK_PRESETS.casual.stats);
  const [monster, setMonster] = useState(null);
  const [renderUrl, setRenderUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Wallet state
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

  // Audio preferences
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [bgmEnabled, setBgmEnabled] = useState(false);

  // ─── Bootstrap ──────────────────────────────────────────────────────────────
  useEffect(() => {
    let mounted = true;
    async function bootstrap() {
      try {
        const res = await fetch(`${API_BASE_URL}/presets`);
        if (!res.ok) throw new Error('Cannot load presets from backend');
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
    return () => { mounted = false; };
  }, []);

  useEffect(() => { syncPreview(); }, [currentKey, walletAddress, activeTokenId]); // eslint-disable-line

  useEffect(() => {
    const provider = getInjectedProvider();
    if (!provider?.on) return undefined;

    const handleAccountsChanged = (accounts) => {
      const address = accounts?.[0] ? getAddress(accounts[0]) : '';
      setWalletAddress(address);
      if (!address) { setWalletBalance(''); setHasMinted(null); setActiveTokenId(0); }
    };
    const handleChainChanged = (chainId) => setWalletChainId(chainId || '');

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
  }, [walletAddress, walletChainId]); // eslint-disable-line

  // ─── Actions ────────────────────────────────────────────────────────────────
  async function syncPreview() {
    setLoading(true);
    setError('');
    try {
      const tokenIdForPreview = activeTokenId || PREVIEW_TOKEN_ID;
      const body = walletAddress ? { wallet: walletAddress } : { preset: currentKey, stats };

      const res = await fetch(`${API_BASE_URL}/sync-preview/${tokenIdForPreview}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('Backend sync preview error');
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
      if (!analyzeRes.ok) throw new Error('Backend analyze error');
      const analyzeData = await analyzeRes.json();
      setMonster(analyzeData.monster);
      if (analyzeData.stats) setStats(analyzeData.stats);
      setAnalysisSource(analyzeData.source || data.source || 'preset');
      setAnalysisReason(analyzeData.fallbackReason || data.fallbackReason || '');
    } catch (err) {
      setError(err.message || 'Cannot connect to backend');
    } finally {
      setLoading(false);
    }
  }

  async function connectWallet() {
    const provider = getInjectedProvider();
    if (!provider) {
      setWalletMessage('No injected wallet found. Open in MiniPay or a wallet with window.ethereum.');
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
      setWalletMessage(provider.isMiniPay ? 'MiniPay wallet connected.' : 'Injected wallet connected.');
    } catch (err) {
      setWalletMessage(err?.message || 'Cannot connect wallet.');
    } finally {
      setWalletBusy(false);
    }
  }

  async function switchToCeloSepolia() {
    const provider = getInjectedProvider();
    if (!provider) { setWalletMessage('No wallet to switch network.'); return; }
    setWalletBusy(true);
    setWalletMessage('');
    try {
      await ensureCeloSepoliaNetwork(provider);
      const chainId = await provider.request({ method: 'eth_chainId' });
      setWalletChainId(chainId || '');
      setWalletMessage('Switched to Celo Sepolia.');
    } catch (err) {
      setWalletMessage(err?.message || 'Cannot switch to Celo Sepolia.');
    } finally {
      setWalletBusy(false);
    }
  }

  async function refreshContractState(address = walletAddress) {
    if (!CONTRACT_ADDRESS || !address) return;
    try {
      const publicClient = createPublicClient({ chain: celoSepolia, transport: http(celoSepolia.rpcUrls.default.http[0]) });
      const [minted, nextId, balanceWei, activeToken] = await Promise.all([
        publicClient.readContract({ address: CONTRACT_ADDRESS, abi: miniMonsterAbi, functionName: 'hasMinted', args: [address] }),
        publicClient.readContract({ address: CONTRACT_ADDRESS, abi: miniMonsterAbi, functionName: 'nextTokenId' }),
        publicClient.getBalance({ address }),
        publicClient.readContract({ address: CONTRACT_ADDRESS, abi: miniMonsterAbi, functionName: 'activeTokenOf', args: [address] }),
      ]);
      setHasMinted(Boolean(minted));
      setNextTokenId(Number(nextId));
      setWalletBalance(Number(formatEther(balanceWei)).toFixed(4));
      setActiveTokenId(Number(activeToken));
    } catch (err) {
      setWalletMessage(`Cannot read contract state: ${err?.shortMessage || err?.message || 'unknown error'}`);
    }
  }

  async function mintViaMiniPay() {
    const provider = getInjectedProvider();
    if (!provider || !walletAddress || !CONTRACT_ADDRESS) {
      setWalletMessage('Missing wallet or contract address to mint.');
      return;
    }
    setMintBusy(true);
    setWalletMessage('');
    try {
      await ensureCeloSepoliaNetwork(provider);
      const walletClient = createWalletClient({ account: walletAddress, chain: celoSepolia, transport: custom(provider) });
      const hash = await walletClient.writeContract({
        address: CONTRACT_ADDRESS, abi: miniMonsterAbi, functionName: 'mintMonster',
        args: [walletAddress], chain: celoSepolia, account: walletAddress,
      });
      setWalletMessage(`Mint tx submitted: ${hash}`);
      await refreshContractState(walletAddress);
      await syncPreview();
    } catch (err) {
      setWalletMessage(err?.shortMessage || err?.message || 'Mint failed.');
    } finally {
      setMintBusy(false);
    }
  }

  async function syncOnchain() {
    const provider = getInjectedProvider();
    if (!provider || !walletAddress || !CONTRACT_ADDRESS || !activeTokenId) {
      setWalletMessage('Need wallet, contract address, and active monster to sync.');
      return;
    }
    setSyncBusy(true);
    setWalletMessage('');
    try {
      await ensureCeloSepoliaNetwork(provider);
      const walletClient = createWalletClient({ account: walletAddress, chain: celoSepolia, transport: custom(provider) });
      const res = await fetch(`${API_BASE_URL}/prepare-sync/${activeTokenId}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet: walletAddress }),
      });
      if (!res.ok) throw new Error('Backend could not prepare signed payload');
      const data = await res.json();
      const hash = await walletClient.writeContract({
        address: CONTRACT_ADDRESS, abi: miniMonsterAbi, functionName: 'syncMonsterWithSignature',
        args: [data.payload, data.signature], chain: celoSepolia, account: walletAddress,
      });
      setWalletMessage(`Sync tx submitted: ${hash}`);
      setRenderUrl(data.renderUrl);
      setMonster(data.monster);
      if (data.stats) setStats(data.stats);
      setAnalysisSource(data.source || 'wallet');
      setAnalysisReason(data.fallbackReason || '');
      await refreshContractState(walletAddress);
    } catch (err) {
      setWalletMessage(err?.shortMessage || err?.message || 'On-chain sync failed.');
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

  // ─── Derived ─────────────────────────────────────────────────────────────────
  const mood = monster?.mood || 'Loading';
  const level = monster?.level || 1;
  const stage = monster?.stage || 1;
  const chainOk = walletChainId?.toLowerCase() === EXPECTED_CHAIN_HEX.toLowerCase();

  const analysisSourceLabel =
    analysisSource === 'blockscout' ? 'Live wallet activity'
      : analysisSource === 'fallback-preset' ? 'Fallback preset'
      : analysisSource === 'provided-stats' ? 'Provided stats'
      : analysisSource === 'manual' ? 'Manual demo edits'
      : 'Preset demo';

  // ─── Render ──────────────────────────────────────────────────────────────────
  const commonProps = { monster, stats, renderUrl, walletAddress, level, stage, mood };

  return (
    <div className="min-h-screen bg-background text-on-background font-body relative flex flex-col">
      <TopBar
        onMenuClick={() => setActiveTab('home')}
        onSettingsClick={() => setActiveTab('settings')}
      />

      {activeTab === 'home' && (
        <HomeScreen
          {...commonProps}
          loading={loading}
          hasMinted={hasMinted}
          activeTokenId={activeTokenId}
          mintBusy={mintBusy}
          syncBusy={syncBusy}
          isMiniPay={isMiniPay}
          contractAddress={CONTRACT_ADDRESS}
          chainOk={chainOk}
          onSync={syncOnchain}
          onMint={mintViaMiniPay}
          onClaim={() => refreshContractState()}
        />
      )}

      {activeTab === 'history' && (
        <HistoryScreen
          {...commonProps}
          analysisSource={analysisSourceLabel}
          analysisReason={analysisReason}
        />
      )}

      {activeTab === 'profile' && (
        <ProfileScreen
          {...commonProps}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsScreen
          walletAddress={walletAddress}
          walletChainId={walletChainId}
          walletBalance={walletBalance}
          isMiniPay={isMiniPay}
          hasMinted={hasMinted}
          activeTokenId={activeTokenId}
          nextTokenId={nextTokenId}
          contractAddress={CONTRACT_ADDRESS}
          walletBusy={walletBusy}
          mintBusy={mintBusy}
          syncBusy={syncBusy}
          chainOk={chainOk}
          walletMessage={walletMessage}
          analysisReason={analysisReason}
          onConnect={connectWallet}
          onSwitchNetwork={switchToCeloSepolia}
          onRefreshContract={() => refreshContractState()}
          onMint={mintViaMiniPay}
          onSync={syncOnchain}
          sfxEnabled={sfxEnabled}
          bgmEnabled={bgmEnabled}
          onToggleSfx={() => setSfxEnabled((v) => !v)}
          onToggleBgm={() => setBgmEnabled((v) => !v)}
          presets={presets}
          currentKey={currentKey}
          onChoosePreset={choosePreset}
        />
      )}

      {activeTab !== 'settings' && (
        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      )}
    </div>
  );
}

export default App;
