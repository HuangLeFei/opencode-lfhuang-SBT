import { useState, useEffect, useCallback, useRef } from "react";
import { useSBT } from "../hooks/useSBT";
import { useWallet } from "../hooks/useWallet";
import { useContractAddress } from "../hooks/useContractAddress";
import {
  Sparkles,
  User,
  FileText,
  Image,
  Loader2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const SBTMint = ({ connectedAddress }) => {
  const { wallet } = useWallet();
  const { getContractAddress } = useContractAddress();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    image: "",
  });

  const [hasExistingSBT, setHasExistingSBT] = useState(false);
  const [mintResult, setMintResult] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const { mintSBT, hasSBT, isLoading, error } = useSBT();

  const hasSBTRef = useRef(hasSBT);
  hasSBTRef.current = hasSBT;
  const getContractAddressRef = useRef(getContractAddress);
  getContractAddressRef.current = getContractAddress;
  const prevShowSuccess = useRef(showSuccess);

  const checkExistingSBT = useCallback(async () => {
    console.log("=== SBTMint: 检查SBT状态 ===");
    console.log("连接地址:", connectedAddress);
    console.log("钱包签名者:", wallet.signer ? "已连接" : "未连接");
    console.log("合约地址:", getContractAddressRef.current());

    if (connectedAddress && wallet.signer) {
      const contractAddress = getContractAddressRef.current();
      const hasSBTResult = await hasSBTRef.current(connectedAddress, wallet.signer, contractAddress);
      console.log("hasSBT检查结果:", hasSBTResult);
      setHasExistingSBT(hasSBTResult);
    } else {
      console.log("跳过检查: 缺少连接地址或签名者");
    }
  }, [connectedAddress, wallet.signer]);

  useEffect(() => {
    checkExistingSBT();
  }, [checkExistingSBT]);

  useEffect(() => {
    if (prevShowSuccess.current === true && showSuccess === false) {
      checkExistingSBT();
    }
    prevShowSuccess.current = showSuccess;
  }, [showSuccess, checkExistingSBT]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.description.trim()) {
      return;
    }

    try {
      if (!wallet.signer || !wallet.provider) {
        throw new Error("钱包未连接");
      }

      const contractAddress = getContractAddressRef.current();
      const result = await mintSBT(
        formData.name,
        formData.description,
        formData.image || "",
        wallet.signer,
        wallet.provider,
        contractAddress,
      );

      if (result.success) {
        setMintResult(result);
        setShowSuccess(true);
        setHasExistingSBT(true);
        setFormData({ name: "", description: "", image: "" });
      }
    } catch (err) {
      console.error("铸造失败:", err);
    }
  };

  const isFormValid = formData.name.trim() && formData.description.trim();

  if (hasExistingSBT && !showSuccess) {
    return (
      <div className="card p-8">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-6">
            <AlertCircle className="w-8 h-8 text-yellow-600" />
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            您已经拥有SBT
          </h2>

          <p className="text-gray-600 mb-6">
            每个地址只能铸造一个SBT。请前往查看页面查看您的SBT。
          </p>

          <p className="text-sm text-gray-500">
            地址：{connectedAddress.slice(0, 6)}...{connectedAddress.slice(-4)}
          </p>
        </div>
      </div>
    );
  }

  if (showSuccess && mintResult) {
    return (
      <div className="card p-8">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-4">铸造成功！</h2>

          <p className="text-gray-600 mb-4">您的SBT已成功铸造到区块链上。</p>

          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-sm font-medium text-gray-900 mb-2">交易详情</p>
            <p className="text-xs text-gray-500 mb-1">
              交易哈希：{mintResult.transactionHash.slice(0, 10)}...
              {mintResult.transactionHash.slice(-8)}
            </p>
            <p className="text-xs text-gray-500">
              区块号：{mintResult.blockNumber}
            </p>
          </div>

          <button onClick={() => {
            setShowSuccess(false);
            window.location.hash = "#view";
          }} className="btn-primary">
            查看我的SBT
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="mx-auto w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mb-4">
          <Sparkles className="w-8 h-8 text-primary-600" />
        </div>

        <h2 className="text-3xl font-bold text-gray-900 mb-4">铸造您的SBT</h2>

        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          创建属于您的灵魂绑定代币，它将成为您在区块链上的独特身份标识。
          SBT一旦铸造，将永久绑定到您的地址。
        </p>
      </div>

      <div className="card p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-900 mb-2">
              <User className="w-4 h-4" />
              <span>名称 *</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="为您的SBT起一个独特的名称"
              className="input-field"
              maxLength={50}
            />
            <p className="text-xs text-gray-500 mt-1">最多50个字符</p>
          </div>

          <div>
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-900 mb-2">
              <FileText className="w-4 h-4" />
              <span>描述 *</span>
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="描述您的SBT代表的身份、成就或特质"
              rows={4}
              className="input-field resize-none"
              maxLength={500}
            />
            <p className="text-xs text-gray-500 mt-1">最多500个字符</p>
          </div>

          <div>
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-900 mb-2">
              <Image className="w-4 h-4" />
              <span>图片链接（可选）</span>
            </label>
            <input
              type="url"
              name="image"
              value={formData.image}
              onChange={handleInputChange}
              placeholder="https://example.com/image.jpg"
              className="input-field"
            />
            <p className="text-xs text-gray-500 mt-1">
              支持JPG、PNG、GIF格式的图片链接
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">重要提示</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• SBT是灵魂绑定代币，一旦铸造无法转移</li>
              <li>• 每个地址只能铸造一个SBT</li>
              <li>• 铸造需要支付Gas费用</li>
              <li>• 请确保信息准确，铸造后无法修改</li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={!isFormValid || isLoading}
            className="btn-primary w-full flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>铸造中...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>铸造SBT</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SBTMint;