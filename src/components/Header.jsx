import { Wallet, Eye, Sparkles, Rocket, Settings } from "lucide-react";

const Header = ({
  connectedAddress,
  network,
  onDisconnect,
  onSettingsClick,
  currentView,
  onViewChange,
}) => {
  const formatAddress = (address) => {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getNetworkName = (chainId) => {
    const networks = {
      1: "以太坊主网",
      3: "Ropsten",
      4: "Rinkeby",
      5: "Goerli",
      11155111: "Sepolia",
      56: "BSC",
      97: "BSC测试网",
      137: "Polygon",
      80001: "Mumbai",
      43114: "Avalanche",
      42161: "Arbitrum",
      10: "Optimism",
    };
    return networks[chainId] || `链ID: ${chainId}`;
  };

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
                  onClick={() => onViewChange("mint")}
                  className={`px-4 py-2 rounded-lg transition-colors ${currentView === "mint"
                    ? "bg-primary-100 text-primary-700"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                >
                  铸造
                </button>
                <button
                  onClick={() => onViewChange("view")}
                  className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-1 ${currentView === "view"
                    ? "bg-primary-100 text-primary-700"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                >
                  <Eye className="w-4 h-4" />
                  <span>查看</span>
                </button>
                <button
                  onClick={() => onViewChange("deploy")}
                  className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-1 ${currentView === "deploy"
                    ? "bg-primary-100 text-primary-700"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                >
                  <Rocket className="w-4 h-4" />
                  <span>部署</span>
                </button>
              </nav>

              <div className="flex items-center space-x-3">
                <button
                  onClick={onSettingsClick}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  title="合约设置"
                >
                  <Settings className="w-5 h-5 text-gray-600" />
                </button>
                {network && network.chainId && (
                  <div className="hidden sm:flex items-center space-x-2 bg-blue-100 px-3 py-2 rounded-lg">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-xs font-medium text-blue-700">
                      {getNetworkName(network.chainId)}
                    </span>
                  </div>
                )}
                <div className="flex items-center space-x-2 bg-gray-100 px-3 py-2 rounded-lg">
                  <Wallet className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-900">
                    {formatAddress(connectedAddress)}
                  </span>
                </div>
                <button
                  onClick={() => {
                    console.log("用户点击断开连接按钮");
                    onDisconnect();
                  }}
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
  );
};

export default Header;
