import { useState } from 'react'
import { Wallet, Loader2 } from 'lucide-react'

const WalletConnect = ({ onConnect }) => {
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState('')

  const connectWallet = async () => {
    setIsConnecting(true)
    setError('')

    try {
      if (typeof window.ethereum === 'undefined') {
        throw new Error('请安装 MetaMask 钱包')
      }

      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      })

      if (accounts.length > 0) {
        onConnect(accounts[0])
      } else {
        throw new Error('未找到钱包账户')
      }
    } catch (err) {
      setError(err.message || '连接钱包失败')
    } finally {
      setIsConnecting(false)
    }
  }

  return (
    <div className="card p-8">
      <div className="text-center">
        <div className="mx-auto w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mb-6">
          <Wallet className="w-8 h-8 text-primary-600" />
        </div>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          连接你的钱包
        </h2>
        
        <p className="text-gray-600 mb-6">
          连接你的以太坊钱包来开始铸造SBT代币
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        <button
          onClick={connectWallet}
          disabled={isConnecting}
          className="btn-primary w-full flex items-center justify-center space-x-2"
        >
          {isConnecting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>连接中...</span>
            </>
          ) : (
            <>
              <Wallet className="w-5 h-5" />
              <span>连接钱包</span>
            </>
          )}
        </button>

        <div className="mt-6 text-sm text-gray-500">
          <p>支持的钱包：MetaMask</p>
          <p className="mt-1">网络：以太坊主网</p>
        </div>
      </div>
    </div>
  )
}

export default WalletConnect