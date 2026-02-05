import { useState, useEffect } from 'react'
import { useSBT } from '../hooks/useSBT'
import { Eye, Calendar, Hash, ExternalLink, User, Image as ImageIcon, AlertCircle } from 'lucide-react'

const SBTView = ({ connectedAddress }) => {
  const [sbt, setSbt] = useState(null)
  const [loading, setLoading] = useState(true)
  
  const { hasSBT, getSBT } = useSBT()

  useEffect(() => {
    fetchSBT()
  }, [connectedAddress])

  const fetchSBT = async () => {
    setLoading(true)
    
    try {
      const hasToken = await hasSBT(connectedAddress)
      if (hasToken) {
        const sbtData = await getSBT(connectedAddress)
        setSbt(sbtData)
      }
    } catch (error) {
      console.error('获取SBT失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatAddress = (address) => {
    if (!address) return ''
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return '未知'
    const date = new Date(timestamp * 1000)
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const openInExplorer = (type, value) => {
    const baseUrl = 'https://etherscan.io'
    const url = type === 'token' 
      ? `${baseUrl}/token/${value}`
      : `${baseUrl}/tx/${value}`
    window.open(url, '_blank')
  }

  if (loading) {
    return (
      <div className="card p-8">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <span className="ml-3 text-gray-600">加载中...</span>
        </div>
      </div>
    )
  }

  if (!sbt) {
    return (
      <div className="card p-8">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-6">
            <AlertCircle className="w-8 h-8 text-gray-400" />
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            未找到SBT
          </h2>
          
          <p className="text-gray-600 mb-6">
            该地址还没有铸造SBT。请前往铸造页面创建您的第一个SBT。
          </p>
          
          <p className="text-sm text-gray-500 mb-6">
            地址：{formatAddress(connectedAddress)}
          </p>
          
          <button
            onClick={() => window.location.hash = '#mint'}
            className="btn-primary"
          >
            前往铸造
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          我的SBT
        </h2>
        <p className="text-lg text-gray-600">
          查看和管理您的灵魂绑定代币
        </p>
      </div>

      <div className="card overflow-hidden">
        <div className="bg-gradient-to-r from-primary-500 to-primary-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold mb-2">{sbt.name}</h3>
              <p className="text-primary-100">Token ID: #{sbt.tokenId}</p>
            </div>
            <div className="text-right">
              <div className="bg-white/20 rounded-lg px-3 py-1 backdrop-blur-sm">
                <span className="text-sm font-medium">灵魂绑定代币</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6">
          {sbt.image && (
            <div className="mb-6">
              <div className="aspect-square max-w-sm mx-auto bg-gray-100 rounded-lg overflow-hidden">
                <img
                  src={sbt.image}
                  alt={sbt.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none'
                    e.target.nextSibling.style.display = 'flex'
                  }}
                />
                <div className="w-full h-full items-center justify-center" style={{display: 'none'}}>
                  <ImageIcon className="w-12 h-12 text-gray-400" />
                </div>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-2">描述</h4>
              <p className="text-gray-900">{sbt.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-200">
              <div>
                <div className="flex items-center space-x-2 text-sm font-medium text-gray-500 mb-1">
                  <Hash className="w-4 h-4" />
                  <span>Token ID</span>
                </div>
                <p className="text-lg font-mono text-gray-900">#{sbt.tokenId}</p>
              </div>

              <div>
                <div className="flex items-center space-x-2 text-sm font-medium text-gray-500 mb-1">
                  <User className="w-4 h-4" />
                  <span>所有者</span>
                </div>
                <div className="flex items-center space-x-2">
                  <p className="text-lg font-mono text-gray-900">{formatAddress(sbt.owner)}</p>
                  <button
                    onClick={() => openInExplorer('address', sbt.owner)}
                    className="text-primary-600 hover:text-primary-700"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center space-x-2 text-sm font-medium text-gray-500 mb-1">
                  <Calendar className="w-4 h-4" />
                  <span>铸造时间</span>
                </div>
                <p className="text-gray-900">{formatDate(sbt.mintedAt)}</p>
              </div>

              <div>
                <div className="flex items-center space-x-2 text-sm font-medium text-gray-500 mb-1">
                  <Eye className="w-4 h-4" />
                  <span>区块链浏览器</span>
                </div>
                <button
                  onClick={() => openInExplorer('token', 'CONTRACT_ADDRESS')}
                  className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                >
                  在Etherscan上查看
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h4 className="font-semibold text-gray-900 mb-3">关于SBT</h4>
        <div className="space-y-2 text-sm text-gray-600">
          <p>• SBT（Soul Bound Token）是灵魂绑定代币，无法转移或交易</p>
          <p>• 每个地址只能拥有一个SBT</p>
          <p>• SBT代表您在区块链上的身份和成就</p>
          <p>• 一旦铸造，信息将永久记录在区块链上</p>
        </div>
      </div>
    </div>
  )
}

export default SBTView