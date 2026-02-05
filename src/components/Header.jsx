import { Wallet, ChevronDown, User, Eye, Sparkles } from 'lucide-react'

const Header = ({ connectedAddress, onDisconnect, currentView, onViewChange }) => {
  const formatAddress = (address) => {
    if (!address) return ''
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-8 h-8 text-primary-600" />
            <h1 className="text-xl font-bold text-gray-900">SBT DApp</h1>
          </div>

          {connectedAddress && (
            <div className="flex items-center space-x-4">
              <nav className="flex space-x-1">
                <button
                  onClick={() => onViewChange('mint')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    currentView === 'mint'
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  铸造
                </button>
                <button
                  onClick={() => onViewChange('view')}
                  className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-1 ${
                    currentView === 'view'
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Eye className="w-4 h-4" />
                  <span>查看</span>
                </button>
              </nav>

              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 bg-gray-100 px-3 py-2 rounded-lg">
                  <Wallet className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-900">
                    {formatAddress(connectedAddress)}
                  </span>
                </div>
                <button
                  onClick={onDisconnect}
                  className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
                >
                  断开连接
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header