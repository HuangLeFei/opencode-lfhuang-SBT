import { useState } from "react";
import { RefreshCw, AlertTriangle } from "lucide-react";

const WalletReset = () => {
  const [isResetting, setIsResetting] = useState(false);

  const resetWalletState = async () => {
    setIsResetting(true);
    
    try {
      // 清理MetaMask状态
      if (typeof window.ethereum !== "undefined") {
        window.ethereum.removeAllListeners();
        
        // 尝试清除权限（如果可能）
        try {
          await window.ethereum.request({
            method: "wallet_revokePermissions",
            params: [{ eth_accounts: {} }],
          });
        } catch (error) {
          console.log("无法撤销权限，这是正常的:", error.message);
        }
      }
      
      // 重新加载页面
      setTimeout(() => {
        window.location.reload();
      }, 1000);
      
    } catch (error) {
      console.error("重置失败:", error);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="card p-4 mb-6 bg-yellow-50 border-yellow-200">
      <div className="flex items-center space-x-3 mb-4">
        <AlertTriangle className="w-5 h-5 text-yellow-600" />
        <h3 className="font-medium text-gray-900">钱包状态重置</h3>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        如果遇到连接问题，可以尝试重置钱包状态并刷新页面。
      </p>

      <button
        onClick={resetWalletState}
        disabled={isResetting}
        className="btn-secondary flex items-center space-x-2"
      >
        <RefreshCw className={`w-4 h-4 ${isResetting ? 'animate-spin' : ''}`} />
        <span>{isResetting ? "重置中..." : "重置钱包状态"}</span>
      </button>
    </div>
  );
};

export default WalletReset;