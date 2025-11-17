/**
 * useWallet Hook
 * Provides wallet connection functionality using wagmi
 */

import { useAccount, useConnect, useDisconnect, useChainId } from "wagmi";

export function useWallet() {
  const { address, isConnected, isConnecting } = useAccount();
  const chainId = useChainId();
  const { connect, connectors, error: connectError } = useConnect();
  const { disconnect } = useDisconnect();

  const connectWallet = () => {
    // Try to connect with injected connector (MetaMask, etc.)
    const injectedConnector = connectors.find((c) => c.id === "injected" || c.id === "metaMask");
    if (injectedConnector) {
      connect({ connector: injectedConnector });
    } else if (connectors.length > 0) {
      // Fallback to first available connector
      connect({ connector: connectors[0] });
    }
  };

  const disconnectWallet = () => {
    disconnect();
  };

  return {
    address,
    isConnected,
    isConnecting,
    chainId,
    connect: connectWallet,
    disconnect: disconnectWallet,
    error: connectError,
  };
}

