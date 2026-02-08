import { useState } from "react";
import { Network, AlertCircle, CheckCircle, Unlink } from "lucide-react";

const NetworkChecker = ({ provider, onNetworkConfigured, onForceDisconnect }) => {
  const [isChecking, setIsChecking] = useState(false);
  const [networkStatus, setNetworkStatus] = useState(null);
  const [lastCheckTime, setLastCheckTime] = useState(null);

  const checkAndConfigureNetwork = async () => {
    // 节流控制：如果最近5秒内检查过，就不重复检查
    if (lastCheckTime && Date.now() - lastCheckTime < 5000) {
      console.log("网络检查过于频繁，请稍后再试");
      return;
    }

    setIsChecking(true);
    setNetworkStatus(null);
    setLastCheckTime(Date.now());

    try {
      if (!window.ethereum) {
        throw new Error("请安装MetaMask");
      }

      // 检查当前网络
      const currentChainId = await window.ethereum.request({
        method: "eth_chainId",
      });

      console.log("当前链ID:", currentChainId);

      // 尝试获取网络信息
      try {
        const network = await provider.getNetwork();
        console.log("网络详情:", network);
        
        setNetworkStatus({
          success: true,
          message: `网络连接正常 (Chain ID: ${Number(network.chainId)})`,
        });

        if (onNetworkConfigured) {
          onNetworkConfigured(true);
        }
      } catch (networkError) {
        console.error("网络检查失败:", networkError);
        
        setNetworkStatus({
          success: false,
          message: `网络连接失败: ${networkError.message}`,
        });

        // 尝试重新连接
        setTimeout(async () => {
          try {
            await provider.getNetwork();
            setNetworkStatus({
              success: true,
              message: "网络重新连接成功",
            });
          } catch (retryError) {
            setNetworkStatus({
              success: false,
              message: "请检查MetaMask网络配置",
            });
          }
        }, 2000);
      }
    } catch (error) {
      console.error("网络检查错误:", error);
      setNetworkStatus({
        success: false,
        message: error.message,
      });
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="card p-4 mb-6">
      <div className="flex items-center space-x-3 mb-4">
        <Network className="w-5 h-5 text-blue-600" />
        <h3 className="font-medium text-gray-900">网络连接检查</h3>
      </div>

      <button
        onClick={checkAndConfigureNetwork}
        disabled={isChecking}
        className="btn-primary mb-4"
      >
        {isChecking ? "检查中..." : "检查网络连接"}
      </button>

      <div className="mt-4">
        {onForceDisconnect && (
          <button
            onClick={onForceDisconnect}
            className="btn-danger flex items-center space-x-2"
          >
            <Unlink className="w-4 h-4" />
            <span>强制断开钱包</span>
          </button>
        )}
      </div>

      {networkStatus && (
        <div
          className={`flex items-start space-x-2 p-3 rounded-lg ${
            networkStatus.success
              ? "bg-green-50 text-green-800"
              : "bg-red-50 text-red-800"
          }`}
        >
          {networkStatus.success ? (
            <CheckCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
          )}
          <div>
            <p className="text-sm font-medium">
              {networkStatus.success ? "✅" : "❌"} {networkStatus.message}
            </p>
            {!networkStatus.success && (
              <div className="mt-2 text-xs space-y-1">
                <p>请检查以下项目：</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>MetaMask是否连接到正确的网络</li>
                  <li>RPC URL是否可访问</li>
                  <li>链ID是否正确</li>
                  <li>私有链节点是否正在运行</li>
                </ul>
                <p className="mt-2 font-medium">
                  合约地址: 0x67aE13a3BB6de244E4ff021Ece2711781E0F9710
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NetworkChecker;