import { useState } from "react";
import { useWallet } from "../hooks/useWallet";
import { ethers } from "ethers";
import { SBT_ABI, SBT_BYTECODE } from "../constants/contracts";
import {
  Rocket,
  CheckCircle,
  AlertCircle,
  Loader2,
  Copy,
  ExternalLink,
  Globe,
  Shield,
} from "lucide-react";

const SBTDeploy = () => {
  const { wallet, network } = useWallet();
  const [isDeploying, setIsDeploying] = useState(false);
  const [deployResult, setDeployResult] = useState(null);
  const [error, setError] = useState(null);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const getBlockExplorerUrl = (chainId) => {
    const explorers = {
      1: "https://etherscan.io",
      137: "https://polygonscan.com",
      56: "https://bscscan.com",
      43114: "https://snowtrace.io",
      42161: "https://arbiscan.io",
      10: "https://optimistic.etherscan.io",
      11155111: "https://sepolia.etherscan.io",
      80001: "https://mumbai.polygonscan.com",
      97: "https://testnet.bscscan.com",
    };
    return explorers[chainId] || "https://etherscan.io";
  };

  const deployContract = async () => {
    if (!wallet.signer || !wallet.provider) {
      setError("请先连接钱包");
      return;
    }

    if (!network.chainId) {
      setError("请先连接到一个网络");
      return;
    }

    setIsDeploying(true);
    setError(null);

    try {
      const factory = new ethers.ContractFactory(
        SBT_ABI,
        SBT_BYTECODE,
        wallet.signer
      );

      console.log("开始部署合约...");
      const contract = await factory.deploy();

      console.log("合约部署交易已发送:", contract.deploymentTransaction().hash);

      await contract.waitForDeployment();
      const contractAddress = await contract.getAddress();

      console.log("合约部署成功:", contractAddress);

      const receipt = await contract.deploymentTransaction().wait();

      setDeployResult({
        contractAddress,
        transactionHash: contract.deploymentTransaction().hash,
        blockNumber: receipt.blockNumber,
        chainId: network.chainId,
        chainName: network.name || `Chain ${network.chainId}`,
      });

      localStorage.setItem("sbt_deployed_contracts", JSON.stringify([
        {
          contractAddress,
          chainId: network.chainId,
          chainName: network.name || `Chain ${network.chainId}`,
          deployedAt: Date.now(),
        },
      ]));
    } catch (err) {
      console.error("部署失败:", err);
      setError(err.message || "合约部署失败");
    } finally {
      setIsDeploying(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2000);
  };

  if (!wallet.isConnected) {
    return (
      <div className="card p-8">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-6">
            <Shield className="w-8 h-8 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            需要连接钱包
          </h2>
          <p className="text-gray-600 mb-6">
            请先连接您的钱包以部署SBT合约
          </p>
        </div>
      </div>
    );
  }

  if (deployResult) {
    const explorerUrl = getBlockExplorerUrl(deployResult.chainId);

    return (
      <div className="space-y-6">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">部署成功！</h2>
          <p className="text-lg text-gray-600">
            您的SBT合约已成功部署到{deployResult.chainName}
          </p>
        </div>

        <div className="card p-8">
          <div className="space-y-6">
            <div>
              <label className="flex items-center space-x-2 text-sm font-medium text-gray-900 mb-2">
                <Globe className="w-4 h-4" />
                <span>合约地址</span>
              </label>
              <div className="flex items-center space-x-2">
                <div className="flex-1 bg-gray-50 border border-gray-200 rounded-lg p-3 font-mono text-sm">
                  {deployResult.contractAddress}
                </div>
                <button
                  onClick={() => copyToClipboard(deployResult.contractAddress)}
                  className="p-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  title="复制地址"
                >
                  {copiedAddress ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <Copy className="w-5 h-5 text-gray-600" />
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-900 mb-2 block">
                  网络
                </label>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                  {deployResult.chainName}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-900 mb-2 block">
                  区块号
                </label>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                  {deployResult.blockNumber}
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-900 mb-2 block">
                交易哈希
              </label>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 font-mono text-sm">
                {deployResult.transactionHash}
              </div>
            </div>

            <div className="flex space-x-4 pt-4">
              <button
                onClick={() => window.open(`${explorerUrl}/address/${deployResult.contractAddress}`, "_blank")}
                className="flex-1 btn-primary flex items-center justify-center space-x-2"
              >
                <ExternalLink className="w-4 h-4" />
                <span>在区块链浏览器查看</span>
              </button>
              <button
                onClick={() => {
                  setDeployResult(null);
                }}
                className="flex-1 btn-secondary"
              >
                部署新合约
              </button>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-medium text-yellow-900 mb-2">重要提示</h4>
              <ul className="text-sm text-yellow-800 space-y-1">
                <li>• 请妥善保存合约地址，后续铸造和查看SBT时需要使用</li>
                <li>• 合约部署后无法修改，请确保连接到正确的网络</li>
                <li>• 您可以在铸造和查看页面输入此合约地址来使用您的合约</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="mx-auto w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mb-4">
          <Rocket className="w-8 h-8 text-primary-600" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">部署SBT合约</h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          部署SBT合约到您当前连接的网络，创建属于您的灵魂绑定代币系统
        </p>
      </div>

      <div className="card p-8">
        <div className="space-y-6">
          <div>
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-900 mb-3">
              <Globe className="w-4 h-4" />
              <span>当前网络</span>
            </label>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    {network.name || `Chain ${network.chainId}`}
                  </h3>
                  <p className="text-sm text-gray-500">链ID: {network.chainId}</p>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-red-900 mb-1">错误</h4>
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">部署信息</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• 网络：{network.name || `Chain ${network.chainId}`}</li>
              <li>• 部署需要支付Gas费用</li>
              <li>• 合约部署后无法修改</li>
              <li>• 您可以在MetaMask中切换网络，部署到不同的链</li>
            </ul>
          </div>

          <button
            onClick={deployContract}
            disabled={!network.chainId || isDeploying}
            className="btn-primary w-full flex items-center justify-center space-x-2"
          >
            {isDeploying ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>部署中...</span>
              </>
            ) : (
              <>
                <Rocket className="w-5 h-5" />
                <span>部署合约</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="card p-6">
        <h4 className="font-semibold text-gray-900 mb-3">关于SBT合约</h4>
        <div className="space-y-2 text-sm text-gray-600">
          <p>• SBT（Soul Bound Token）是基于ERC721的灵魂绑定代币</p>
          <p>• 每个地址只能铸造一个SBT</p>
          <p>• SBT无法转移或交易，永久绑定到地址</p>
          <p>• 合约包含mint、hasSBT、getSBT等核心功能</p>
        </div>
      </div>
    </div>
  );
};

export default SBTDeploy;
