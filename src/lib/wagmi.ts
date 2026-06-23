'use client';

import { createConfig, http } from 'wagmi';
import { bsc, bscTestnet } from 'wagmi/chains';
import { injected, coinbaseWallet } from 'wagmi/connectors';
import { getDefaultConfig } from '@rainbow-me/rainbowkit';

const projectId = process.env.NEXT_PUBLIC_WC_PROJECT_ID;

// A real WalletConnect Cloud / Reown project id is required for the WalletConnect
// relay and WC-based mobile wallets. Crucially, RainbowKit's getDefaultConfig
// (and wallets like metaMaskWallet) THROW "No projectId found" at config-creation
// time when it's missing — which breaks the production build during prerender.
//
// So: only call getDefaultConfig when a real id is present. Otherwise fall back to
// a config built from connectors that DO NOT require a projectId — injected
// (MetaMask / browser wallets) + Coinbase Wallet — so the app builds and runs with
// zero configuration. Set NEXT_PUBLIC_WC_PROJECT_ID to unlock the full picker.
const hasValidProjectId =
  !!projectId &&
  projectId !== 'aura_dev_placeholder' &&
  projectId !== 'YOUR_WALLETCONNECT_PROJECT_ID';

const chains = [bsc, bscTestnet] as const;

export const wagmiConfig = hasValidProjectId
  ? getDefaultConfig({
      appName: 'AURA Staking',
      projectId: projectId!,
      chains,
      ssr: true,
    })
  : createConfig({
      chains,
      connectors: [
        injected(),
        coinbaseWallet({ appName: 'AURA Staking' }),
      ],
      transports: {
        [bsc.id]: http(),
        [bscTestnet.id]: http(),
      },
      ssr: true,
    });

export const walletConnectEnabled = hasValidProjectId;
