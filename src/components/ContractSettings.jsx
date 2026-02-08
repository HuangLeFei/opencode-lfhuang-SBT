import { useState } from "react";
import { useContractAddress } from "../hooks/useContractAddress";
import {
  X,
  Settings,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const ContractSettings = ({ isOpen, onClose }) => {
  const {
    customContractAddress,
    defaultContractAddress,
    localStorageEnabled,
    updateContractAddress,
    updateDefaultContractAddress,
    resetContractAddress,
    resetToSystemDefault,
    getContractAddressInfo
  } = useContractAddress();

  const [inputAddress, setInputAddress] = useState("");
  const [inputType, setInputType] = useState("custom");
  const [error, setError] = useState("");

  const contractInfo = getContractAddressInfo();

  const handleSave = () => {
    if (!inputAddress.trim()) {
      if (inputType === "custom") {
        resetContractAddress();
      } else if (inputType === "default") {
        updateDefaultContractAddress("");
      }
      onClose();
      return;
    }

    if (!/^0x[a-fA-F0-9]{40}$/.test(inputAddress)) {
      setError("请输入有效的以太坊地址（42位十六进制字符）");
      return;
    }

    if (inputType === "custom") {
      updateContractAddress(inputAddress);
    } else {
      updateDefaultContractAddress(inputAddress);
    }
    setError("");
    setInputAddress("");
    onClose();
  };

  const handleReset = () => {
    setInputAddress("");
    setError("");
  };

  const handleTypeChange = (type) => {
    setInputType(type);
    setInputAddress("");
    setError("");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Settings className="w-5 h-5 text-gray-600" />
              <h2 className="text-xl font-bold text-gray-900">合约设置</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {!localStorageEnabled && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-red-900 mb-1">存储错误</h4>
                  <p className="text-sm text-red-700">
                    本地存储不可用，无法保存合约地址设置。请检查浏览器设置，确保本地存储功能已启用。
                  </p>
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-900 mb-2">
              <span>默认合约地址</span>
            </label>
            <div className="space-y-2">
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 font-mono text-sm break-all">
                {contractInfo.type === "default" ? contractInfo.address : (defaultContractAddress || "使用 .env 预设")}
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => {
                    handleTypeChange("default");
                    setInputAddress(defaultContractAddress || "");
                  }}
                  className="flex-1 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm font-medium"
                >
                  修改默认地址
                </button>
                <button
                  onClick={() => {
                    resetToSystemDefault();
                    setInputAddress("");
                    setError("");
                  }}
                  className="px-4 py-2 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors text-sm font-medium"
                  title="清除所有本地设置，恢复到 .env 初始配置"
                >
                  恢复系统预设
                </button>
                {defaultContractAddress && (
                  <button
                    onClick={() => {
                      updateDefaultContractAddress("");
                      setInputAddress("");
                    }}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
                  >
                    重置默认
                  </button>
                )}
              </div>
              <p className="text-xs text-gray-500">
                持久化的全局默认地址。若未设置，将使用 .env 中的配置。
              </p>
            </div>
          </div>

          <div>
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-900 mb-2">
              <span>自定义合约地址</span>
            </label>
            <div className="space-y-2">
              <div className="relative">
                <input
                  type="text"
                  value={inputType === "custom" ? inputAddress : ""}
                  onChange={(e) => {
                    if (inputType !== "custom") setInputType("custom");
                    setInputAddress(e.target.value);
                    setError("");
                  }}
                  placeholder="留空使用默认合约地址"
                  className="input-field pr-10 font-mono text-sm"
                />
                {inputType === "custom" && inputAddress && (
                  <button
                    onClick={handleReset}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 rounded transition-colors"
                    title="清空"
                  >
                    <X className="w-4 h-4 text-gray-400" />
                  </button>
                )}
              </div>
              <p className="text-xs text-gray-500">
                优先级最高。输入后将临时覆盖默认地址。留空则退回使用默认地址。
              </p>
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

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-green-900 mb-1">当前生效地址</h4>
                <p className="text-sm text-green-700">
                  {contractInfo.type === "custom" ? "正在使用自定义合约地址" : "正在使用默认合约地址"}
                </p>
                <p className="text-xs text-green-600 mt-2 font-mono break-all font-bold">
                  {contractInfo.address}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">优先级说明</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• 优先级：<strong>自定义地址 &gt; 默认地址</strong></li>
              <li>• <strong>默认地址</strong>：持久化保存，未手动设置时通过 .env 加载</li>
              <li>• <strong>自定义地址</strong>：临时覆盖，清空后回退到默认地址</li>
              <li>• 合约设置保存在本地浏览器中，刷新页面后仍然有效</li>
            </ul>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={handleSave}
              className="flex-1 btn-primary flex items-center justify-center space-x-2"
            >
              <CheckCircle className="w-4 h-4" />
              <span>保存设置</span>
            </button>
            <button
              onClick={onClose}
              className="flex-1 btn-secondary"
            >
              取消
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContractSettings;