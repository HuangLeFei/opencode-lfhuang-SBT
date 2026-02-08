import { useState } from "react";
import WalletConnect from "./components/WalletConnect";
import SBTMint from "./components/SBTMint";
import SBTView from "./components/SBTView";
import SBTDeploy from "./components/SBTDeploy";
import ContractSettings from "./components/ContractSettings";
import Header from "./components/Header";
import Alert from "./components/Alert";
import NetworkInfo from "./components/NetworkInfo";
import NetworkChecker from "./components/NetworkChecker";
import ContractDebugger from "./components/ContractDebugger";
import WalletReset from "./components/WalletReset";
import MintingGuide from "./components/MintingGuide";
import { useWallet } from "./hooks/useWallet";
import { Settings, ChevronDown, ChevronUp } from "lucide-react";

function App() {
  const [currentView, setCurrentView] = useState("mint");
  const [alert, setAlert] = useState(null);
  const [showTools, setShowTools] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const { wallet, network, connect, disconnect } = useWallet();

  const handleWalletConnect = async () => {
    try {
      await connect();
      setAlert({
        type: "success",
        title: "连接成功",
        message: "钱包已成功连接，您可以开始铸造SBT了",
      });
      setTimeout(() => setAlert(null), 3000);
    } catch (error) {
      setAlert({
        type: "error",
        title: "连接失败",
        message: error.message || "钱包连接失败",
      });
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const handleWalletDisconnect = () => {
    console.log("调用handleWalletDisconnect");
    disconnect();
    setAlert({
      type: "info",
      title: "已断开连接",
      message: "钱包连接已断开",
    });
    setTimeout(() => setAlert(null), 2000);
  };

  const handleForceDisconnect = () => {
    console.log("强制断开连接");

    // 强制清理所有状态
    if (typeof window.ethereum !== "undefined") {
      window.ethereum.removeAllListeners();
    }

    // 直接调用disconnect函数
    disconnect();

    setAlert({
      type: "info",
      title: "强制断开连接",
      message: "钱包连接已强制断开，请刷新页面以完全重置状态",
    });
    setTimeout(() => setAlert(null), 3000);
  };

  return (
    <div className="min-h-screen gradient-bg">
      <Header
        connectedAddress={wallet.address}
        network={network}
        onDisconnect={handleWalletDisconnect}
        onSettingsClick={() => setShowSettings(true)}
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
        {!wallet.isConnected ? (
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
              <WalletReset />
            </div>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto animate-slide-up">
            <div className="mb-6">
              <button
                onClick={() => setShowTools(!showTools)}
                className="flex items-center space-x-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                <Settings className="w-4 h-4" />
                <span>开发工具箱</span>
                {showTools ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>

            {showTools && (
              <div className="space-y-6 mb-8 animate-fade-in">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <NetworkChecker
                    provider={wallet.provider}
                    onForceDisconnect={handleForceDisconnect}
                  />
                  <ContractDebugger signer={wallet.signer} provider={wallet.provider} />
                </div>
                <NetworkInfo />
              </div>
            )}

            {currentView === "mint" && (
              <div className="space-y-6">
                <MintingGuide />
                <SBTMint connectedAddress={wallet.address} />
              </div>
            )}
            {currentView === "view" && (
              <SBTView connectedAddress={wallet.address} />
            )}
            {currentView === "deploy" && (
              <SBTDeploy />
            )}
          </div>
        )}
      </main>

      <ContractSettings
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />

      <footer className="mt-16 pb-8">
        <div className="container mx-auto px-4 text-center text-gray-500">
          <p>&copy; 2026 SBT DApp. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
