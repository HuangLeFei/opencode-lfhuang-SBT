import { useState } from "react";
import { ethers } from "ethers";
import { SBT_ABI } from "../constants/contracts";
import { useContractAddress } from "../hooks/useContractAddress";
import { Bug, CheckCircle, AlertCircle } from "lucide-react";

const ContractDebugger = ({ signer, provider }) => {
  const { getContractAddress } = useContractAddress();
  const currentContractAddress = getContractAddress();
  const [debugInfo, setDebugInfo] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  const [lastCheckTime, setLastCheckTime] = useState(null);

  const debugContract = async () => {
    if (!signer || !provider) {
      setDebugInfo({
        success: false,
        message: "钱包未连接",
      });
      return;
    }

    // 节流控制
    if (lastCheckTime && Date.now() - lastCheckTime < 5000) {
      console.log("调试检查过于频繁，请稍后再试");
      return;
    }

    setIsChecking(true);
    setLastCheckTime(Date.now());
    const info = { success: true, checks: [] };

    try {
      const contract = new ethers.Contract(currentContractAddress, SBT_ABI, signer);
      const userAddress = await signer.getAddress();

      // 检查1: 合约是否存在
      try {
        const code = await provider.getCode(currentContractAddress);
        console.log("合约字节码长度:", code.length);
        console.log("合约字节码前缀:", code.substring(0, 10));
        info.checks.push({
          name: "合约存在性",
          status: code !== "0x" ? "success" : "error",
          message: code !== "0x" ? "合约已部署" : "合约不存在或未部署",
          details: `字节码长度: ${code.length}`
        });

        if (code === "0x") {
          info.success = false;
          info.message = "合约未部署，请先部署合约";
        }
      } catch (error) {
        info.checks.push({
          name: "合约存在性",
          status: "error",
          message: "无法检查合约",
          details: error.message
        });
      }

      // 检查2: 网络信息
      try {
        const network = await provider.getNetwork();
        info.checks.push({
          name: "网络信息",
          status: "success",
          message: `Chain ID: ${Number(network.chainId)}`,
          details: `网络名称: ${network.name || "未知"}`
        });
      } catch (error) {
        info.checks.push({
          name: "网络信息",
          status: "error",
          message: "获取网络信息失败",
          details: error.message
        });
      }

      // 检查3: 用户余额
      try {
        const balance = await provider.getBalance(userAddress);
        info.checks.push({
          name: "账户余额",
          status: parseFloat(ethers.formatEther(balance)) > 0.001 ? "success" : "warning",
          message: `余额: ${ethers.formatEther(balance)} ETH`,
          details: parseFloat(ethers.formatEther(balance)) > 0.001 ? "余额充足" : "余额可能不足"
        });
      } catch (error) {
        info.checks.push({
          name: "账户余额",
          status: "error",
          message: "获取余额失败",
          details: error.message
        });
      }

      // 检查4: 是否已有SBT
      let hasSBT = false;
      try {
        hasSBT = await contract.hasSBT(userAddress);
        console.log("检查SBT状态结果:", hasSBT);
        info.checks.push({
          name: "SBT状态",
          status: hasSBT ? "warning" : "success",
          message: hasSBT ? "该地址已有SBT" : "该地址暂无SBT",
          details: `地址: ${userAddress}`
        });
      } catch (error) {
        console.error("检查SBT状态失败:", error);
        info.checks.push({
          name: "SBT状态",
          status: "error",
          message: "检查SBT状态失败",
          details: error.message
        });
      }

      // 检查5: Gas估算（仅当没有SBT时才估算）
      console.log("hasSBT值:", hasSBT, "准备进行Gas估算检查");
      if (!hasSBT) {
        console.log("开始Gas估算...");
        try {
          console.log("Gas估算参数:", {
            name: "测试名称",
            description: "测试描述",
            image: ""
          });

          // 先尝试直接调用mint函数，不估算gas
          console.log("尝试直接调用mint函数...");
          try {
            const callResult = await contract.mint.staticCall(
              "测试名称",
              "测试描述",
              ""
            );
            console.log("静态调用成功:", callResult);
          } catch (staticCallError) {
            console.error("静态调用失败:", staticCallError);
            console.error("静态调用错误代码:", staticCallError.code);
            console.error("静态调用错误消息:", staticCallError.message);
            console.error("静态调用错误数据:", staticCallError.data);
          }

          // 然后估算gas
          const gasEstimate = await contract.mint.estimateGas(
            "测试名称",
            "测试描述",
            ""
          );
          console.log("Gas估算成功:", gasEstimate.toString());
          info.checks.push({
            name: "Gas估算",
            status: "success",
            message: `预估Gas: ${gasEstimate.toString()}`,
            details: "交易参数验证通过"
          });
        } catch (error) {
          console.error("Gas估算失败，完整错误:", error);
          console.error("错误代码:", error.code);
          console.error("错误消息:", error.message);
          console.error("错误数据:", error.data);
          console.error("错误原因:", error.reason);
          console.error("错误堆栈:", error.stack);

          let errorMessage = "Gas估算失败";
          let errorDetails = error.message || "未知错误";

          if (error.code === 'CALL_EXCEPTION') {
            errorDetails = `合约调用异常: ${error.message}`;
            if (error.data) {
              errorDetails += `\n错误数据: ${error.data}`;
            }
            if (error.reason) {
              errorDetails += `\n错误原因: ${error.reason}`;
            }
          } else if (error.reason) {
            errorDetails = `合约回滚: ${error.reason}`;
          }

          info.checks.push({
            name: "Gas估算",
            status: "error",
            message: errorMessage,
            details: errorDetails
          });
        }
      } else {
        console.log("跳过Gas估算，因为已有SBT");
        info.checks.push({
          name: "Gas估算",
          status: "info",
          message: "跳过Gas估算",
          details: "该地址已有SBT，无法再次铸造"
        });
      }

    } catch (error) {
      info.success = false;
      info.message = error.message;
    }

    setDebugInfo(info);
    setIsChecking(false);
  };

  return (
    <div className="card p-4 mb-6">
      <div className="flex items-center space-x-3 mb-4">
        <Bug className="w-5 h-5 text-purple-600" />
        <h3 className="font-medium text-gray-900">合约调试器</h3>
      </div>

      <button
        onClick={debugContract}
        disabled={isChecking}
        className="btn-secondary mb-4"
      >
        {isChecking ? "调试中..." : "开始调试"}
      </button>

      {debugInfo && (
        <div className="space-y-3">
          <div className="text-xs font-mono bg-gray-50 p-3 rounded">
            合约地址: {currentContractAddress}
          </div>

          {debugInfo.checks.map((check, index) => (
            <div
              key={index}
              className={`flex items-start space-x-2 p-3 rounded-lg ${check.status === "success"
                ? "bg-green-50 text-green-800"
                : check.status === "warning"
                  ? "bg-yellow-50 text-yellow-800"
                  : check.status === "info"
                    ? "bg-blue-50 text-blue-800"
                    : "bg-red-50 text-red-800"
                }`}
            >
              {check.status === "success" ? (
                <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              ) : check.status === "info" ? (
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              )}
              <div className="flex-1">
                <p className="text-sm font-medium">{check.name}</p>
                <p className="text-xs">{check.message}</p>
                {check.details && (
                  <p className="text-xs mt-1 opacity-75">{check.details}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContractDebugger;