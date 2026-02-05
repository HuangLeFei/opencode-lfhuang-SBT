import { useState, useEffect } from 'react'
import WalletConnect from './components/WalletConnect'
import SBTMint from './components/SBTMint'
import SBTView from './components/SBTView'
import Header from './components/Header'
import Alert from './components/Alert'

function App() {
  const [connectedAddress, setConnectedAddress] = useState(null)
  const [currentView, setCurrentView] = useState('mint')
  const [alert, setAlert] = useState(null)

  const handleWalletConnect = (address) => {
    setConnectedAddress(address)
    setAlert({
      type: 'success',
      title: '连接成功',
      message: '钱包已成功连接，您可以开始铸造SBT了'
    })
    setTimeout(() => setAlert(null), 3000)
  }

  const handleWalletDisconnect = () => {
    setConnectedAddress(null)
    setAlert({
      type: 'info',
      title: '已断开连接',
      message: '钱包连接已断开'
    })
    setTimeout(() => setAlert(null), 2000)
  }

  return (
    <div className="min-h-screen gradient-bg">
      <Header 
        connectedAddress={connectedAddress}
        onDisconnect={handleWalletDisconnect}
        currentView={currentView}
        onViewChange={setCurrentView}
      />
      
      {alert && (
        <div className="container mx-auto px-4 pt-4">
          <Alert
            type={alert.type}
            title={alert.title}
            message={alert.message}
            onClose={() => setAlert(null)}
          />
        </div>
      )}

      <main className="container mx-auto px-4 py-8">
        {!connectedAddress ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-in">
            <div className="max-w-md w-full px-4">
              <div className="text-center mb-8 sm:mb-12">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 text-balance">
                  SBT 灵魂绑定代币
                </h1>
                <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
                  铸造属于你的独特身份标识，永久绑定你的数字身份
                </p>
              </div>
              <WalletConnect onConnect={handleWalletConnect} />
            </div>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto animate-slide-up">
            {currentView === 'mint' && (
              <SBTMint connectedAddress={connectedAddress} />
            )}
            {currentView === 'view' && (
              <SBTView connectedAddress={connectedAddress} />
            )}
          </div>
        )}
      </main>

      <footer className="mt-16 pb-8">
        <div className="container mx-auto px-4 text-center text-gray-500">
          <p>&copy; 2026 SBT DApp. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default App