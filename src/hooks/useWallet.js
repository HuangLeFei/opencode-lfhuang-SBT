import { useState, useEffect, useCallback, useRef } from "react";
import { connectWallet, formatAddress, formatBalance } from "../utils/web3";

export const useWallet = () => {
  const [wallet, setWallet] = useState({
    address: null,
    provider: null,
    signer: null,
    balance: "0",
    isConnected: false,
    isLoading: false,
    error: null,
  });

  const [network, setNetwork] = useState({
    chainId: null,
    name: null,
  });

  // 使用ref来避免循环依赖
  const walletRef = useRef(wallet);
  walletRef.current = wallet;

  const disconnectRef = useRef(null);
  const disconnect = useCallback(() => {
    console.log("断开连接");

    // 清理事件监听器
    if (typeof window.ethereum !== "undefined") {
      window.ethereum.removeAllListeners();
    }

    setWallet({
      address: null,
      provider: null,
      signer: null,
      balance: "0",
      isConnected: false,
      isLoading: false,
      error: null,
    });
    setNetwork({
      chainId: null,
      name: null,
    });
  }, []);

  disconnectRef.current = disconnect;

  const checkConnection = async () => {
    if (typeof window.ethereum === "undefined") return;

    try {
      const accounts = await window.ethereum.request({
        method: "eth_accounts",
      });

      if (accounts.length > 0 && !wallet.isConnected) {
        const { provider, signer, address } = await connectWallet();
        const balance = await provider.getBalance(address);
        const network = await provider.getNetwork();

        console.log('从小狐狸读取的网络信息:');
        console.log('- 原始 chainId:', network.chainId);
        console.log('- chainId 类型:', typeof network.chainId);
        console.log('- 转换后的 chainId:', parseInt(network.chainId.toString()));
        console.log('- 网络名称:', network.name);

        setWallet({
          address,
          provider,
          signer,
          balance: formatBalance(balance),
          isConnected: true,
          isLoading: false,
          error: null,
        });

        setNetwork({
          chainId: parseInt(network.chainId.toString()),
          name: network.name,
        });
      }
    } catch (error) {
      console.error("检查连接失败:", error);
    }
  };

  const handleAccountsChanged = useCallback(
    (accounts) => {
      if (accounts.length === 0) {
        console.log("账户为空，断开连接");
        if (disconnectRef.current) {
          disconnectRef.current();
        }
      } else {
        setWallet((prev) => ({ ...prev, address: accounts[0] }));
      }
    },
    [],
  );

  const handleChainChanged = useCallback(async () => {
    console.log("链变更，重新连接...");
    // 重新获取provider和signer信息，而不是刷新页面
    const currentWallet = walletRef.current;
    if (currentWallet.provider) {
      try {
        const network = await currentWallet.provider.getNetwork();
        setNetwork({
          chainId: parseInt(network.chainId.toString()),
          name: network.name,
        });
      } catch (error) {
        console.error("更新网络信息失败:", error);
        // 如果获取网络信息失败，断开连接
        if (disconnectRef.current) {
          disconnectRef.current();
        }
      }
    }
  }, []);

  const handleDisconnect = useCallback(() => {
    if (disconnectRef.current) {
      disconnectRef.current();
    }
  }, []);

  const setupEventListeners = useCallback(() => {
    if (typeof window.ethereum === "undefined") return;

    // 清除之前的监听器
    window.ethereum.removeAllListeners();

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);
    window.ethereum.on("disconnect", handleDisconnect);
  }, [handleAccountsChanged, handleChainChanged, handleDisconnect]);

  useEffect(() => {
    checkConnection();

    // 清理函数
    return () => {
      if (typeof window.ethereum !== "undefined") {
        window.ethereum.removeAllListeners();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const connect = async () => {
    setWallet((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      // 清理之前的状态
      if (typeof window.ethereum !== "undefined") {
        window.ethereum.removeAllListeners();
      }

      const { provider, signer, address } = await connectWallet();
      const balance = await provider.getBalance(address);
      const network = await provider.getNetwork();

      console.log('从小狐狸读取的网络信息 (connect):');
      console.log('- 原始 chainId:', network.chainId);
      console.log('- chainId 类型:', typeof network.chainId);
      console.log('- 转换后的 chainId:', parseInt(network.chainId.toString()));
      console.log('- 网络名称:', network.name);

      setWallet({
        address,
        provider,
        signer,
        balance: formatBalance(balance),
        isConnected: true,
        isLoading: false,
        error: null,
      });

      setNetwork({
        chainId: parseInt(network.chainId.toString()),
        name: network.name,
      });

      // 重新设置事件监听器
      setTimeout(() => {
        setupEventListeners();
      }, 100);

      return { provider, signer, address };
    } catch (error) {
      setWallet((prev) => ({
        ...prev,
        isLoading: false,
        error: error.message,
      }));
      throw error;
    }
  };

  const switchNetwork = async (chainId) => {
    if (!wallet.provider) throw new Error("钱包未连接");

    try {
      await wallet.provider.send("wallet_switchEthereumChain", [
        { chainId: `0x${chainId.toString(16)}` },
      ]);
    } catch (error) {
      throw new Error("切换网络失败: " + error.message);
    }
  };

  return {
    wallet,
    network,
    connect,
    disconnect,
    switchNetwork,
    formatAddress,
    formatBalance,
  };
};