import { useState, useEffect } from "react";
import { useWallet } from "../hooks/useWallet";

const NetworkInfo = () => {
  const { wallet, network } = useWallet();
  const [networkDetails, setNetworkDetails] = useState(null);

  useEffect(() => {
    const getNetworkDetails = async () => {
      if (wallet.provider) {
        try {
          const details = await wallet.provider.getNetwork();
          setNetworkDetails({
            name: details.name,
            chainId: Number(details.chainId),
          });
        } catch (error) {
          console.error("获取网络详情失败:", error);
        }
      }
    };

    getNetworkDetails();
  }, [wallet.provider]);

  if (!wallet.isConnected) return null;

  return (
    <div className="mb-4 p-4 bg-gray-50 rounded-lg">
      <h3 className="text-sm font-medium text-gray-700 mb-2">网络信息</h3>
      <div className="text-xs space-y-1">
        <div>链ID: {network.chainId}</div>
        <div>网络名称: {networkDetails?.name || "未知"}</div>
        <div>合约地址: 0x67aE13a3BB6de244E4ff021Ece2711781E0F9710</div>
        <div>钱包地址: {wallet.address}</div>
      </div>
    </div>
  );
};

export default NetworkInfo;