import { useState, useEffect } from 'react'
import { connectWallet, formatAddress, formatBalance } from '../utils/web3'

export const useWallet = () => {
  const [wallet, setWallet] = useState({
    address: null,
    provider: null,
    signer: null,
    balance: '0',
    isConnected: false,
    isLoading: false,
    error: null
  })

  const [network, setNetwork] = useState({
    chainId: null,
    name: null
  })

  useEffect(() => {
    checkConnection()
    setupEventListeners()
  }, [])

  const checkConnection = async () => {
    if (typeof window.ethereum === 'undefined') return

    try {
      const accounts = await window.ethereum.request({ 
        method: 'eth_accounts' 
      })
      
      if (accounts.length > 0) {
        const { provider, signer, address } = await connectWallet()
        const balance = await provider.getBalance(address)
        const network = await provider.getNetwork()
        
        setWallet({
          address,
          provider,
          signer,
          balance: formatBalance(balance),
          isConnected: true,
          isLoading: false,
          error: null
        })
        
        setNetwork({
          chainId: Number(network.chainId),
          name: network.name
        })
      }
    } catch (error) {
      console.error('检查连接失败:', error)
    }
  }

  const setupEventListeners = () => {
    if (typeof window.ethereum === 'undefined') return

    window.ethereum.on('accountsChanged', handleAccountsChanged)
    window.ethereum.on('chainChanged', handleChainChanged)
    window.ethereum.on('disconnect', handleDisconnect)
  }

  const handleAccountsChanged = (accounts) => {
    if (accounts.length === 0) {
      disconnect()
    } else {
      setWallet(prev => ({ ...prev, address: accounts[0] }))
    }
  }

  const handleChainChanged = () => {
    window.location.reload()
  }

  const handleDisconnect = () => {
    disconnect()
  }

  const connect = async () => {
    setWallet(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      const { provider, signer, address } = await connectWallet()
      const balance = await provider.getBalance(address)
      const network = await provider.getNetwork()
      
      setWallet({
        address,
        provider,
        signer,
        balance: formatBalance(balance),
        isConnected: true,
        isLoading: false,
        error: null
      })
      
      setNetwork({
        chainId: Number(network.chainId),
        name: network.name
      })
      
      return { provider, signer, address }
    } catch (error) {
      setWallet(prev => ({
        ...prev,
        isLoading: false,
        error: error.message
      }))
      throw error
    }
  }

  const disconnect = () => {
    setWallet({
      address: null,
      provider: null,
      signer: null,
      balance: '0',
      isConnected: false,
      isLoading: false,
      error: null
    })
    setNetwork({
      chainId: null,
      name: null
    })
  }

  const switchNetwork = async (chainId) => {
    if (!wallet.provider) throw new Error('钱包未连接')

    try {
      await wallet.provider.send('wallet_switchEthereumChain', [
        { chainId: `0x${chainId.toString(16)}` }
      ])
    } catch (error) {
      throw new Error('切换网络失败: ' + error.message)
    }
  }

  return {
    wallet,
    network,
    connect,
    disconnect,
    switchNetwork,
    formatAddress,
    formatBalance
  }
}