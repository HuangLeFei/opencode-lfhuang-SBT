import { useState, useEffect } from "react";
import { FALLBACK_SBT_CONTRACT_ADDRESS } from "../constants/contracts";

const DEFAULT_CONTRACT_KEY = "sbt_default_contract_address";
const CUSTOM_CONTRACT_KEY = "sbt_custom_contract_address";

export const useContractAddress = () => {
  const [customContractAddress, setCustomContractAddress] = useState("");
  const [defaultContractAddress, setDefaultContractAddress] = useState("");
  const [localStorageEnabled, setLocalStorageEnabled] = useState(true);

  useEffect(() => {
    console.log("=== useContractAddress 初始化 ===");

    // 测试 localStorage 是否可用
    try {
      localStorage.setItem('test', 'test');
      localStorage.removeItem('test');
      setLocalStorageEnabled(true);
      console.log("localStorage 可用");
    } catch (error) {
      setLocalStorageEnabled(false);
      console.error("localStorage 不可用:", error);
      return;
    }

    try {
      const savedDefault = localStorage.getItem(DEFAULT_CONTRACT_KEY);
      const savedCustom = localStorage.getItem(CUSTOM_CONTRACT_KEY);

      console.log("从 localStorage 读取默认地址:", savedDefault);
      console.log("从 localStorage 读取自定义地址:", savedCustom);

      if (savedDefault) {
        console.log("设置默认地址状态:", savedDefault);
        setDefaultContractAddress(savedDefault);
      }

      if (savedCustom) {
        console.log("设置自定义地址状态:", savedCustom);
        setCustomContractAddress(savedCustom);
      }
    } catch (error) {
      console.error("从 localStorage 读取数据失败:", error);
    }
  }, []);

  const updateContractAddress = (address) => {
    if (!localStorageEnabled) {
      console.error("localStorage 不可用，无法保存自定义合约地址");
      return;
    }

    try {
      if (address && address.trim()) {
        console.log("保存自定义地址到 localStorage:", address.trim());
        localStorage.setItem(CUSTOM_CONTRACT_KEY, address.trim());
        setCustomContractAddress(address.trim());
        console.log("更新 customContractAddress 状态:", address.trim());
      } else {
        console.log("移除 localStorage 中的自定义地址");
        localStorage.removeItem(CUSTOM_CONTRACT_KEY);
        setCustomContractAddress("");
        console.log("更新 customContractAddress 状态为空");
      }
    } catch (error) {
      console.error("保存自定义合约地址失败:", error);
    }
  };

  const updateDefaultContractAddress = (address) => {
    if (!localStorageEnabled) {
      console.error("localStorage 不可用，无法保存默认合约地址");
      return;
    }

    try {
      console.log("=== updateDefaultContractAddress 被调用 ===");
      console.log("地址:", address);

      if (address && address.trim()) {
        console.log("保存地址到 localStorage:", address.trim());
        localStorage.setItem(DEFAULT_CONTRACT_KEY, address.trim());
        setDefaultContractAddress(address.trim());
        console.log("更新 defaultContractAddress 状态:", address.trim());
      } else {
        console.log("移除 localStorage 中的默认地址");
        localStorage.removeItem(DEFAULT_CONTRACT_KEY);
        setDefaultContractAddress("");
        console.log("更新 defaultContractAddress 状态为空");
      }
    } catch (error) {
      console.error("保存默认合约地址失败:", error);
    }
  };

  const resetContractAddress = () => {
    if (!localStorageEnabled) {
      console.error("localStorage 不可用，无法重置自定义合约地址");
      return;
    }

    try {
      localStorage.removeItem(CUSTOM_CONTRACT_KEY);
      setCustomContractAddress("");
    } catch (error) {
      console.error("重置自定义合约地址失败:", error);
    }
  };

  const resetToSystemDefault = () => {
    if (!localStorageEnabled) {
      console.error("localStorage 不可用，无法重置到系统预设");
      return;
    }

    try {
      console.log("=== 重置到系统预设地址 ===");
      localStorage.removeItem(CUSTOM_CONTRACT_KEY);
      localStorage.removeItem(DEFAULT_CONTRACT_KEY);
      setCustomContractAddress("");
      setDefaultContractAddress("");
      console.log("已清除所有本地合约地址设置");
    } catch (error) {
      console.error("重置到系统预设失败:", error);
    }
  };

  const getContractAddress = () => {
    if (customContractAddress) {
      return customContractAddress;
    }
    if (defaultContractAddress) {
      return defaultContractAddress;
    }
    return FALLBACK_SBT_CONTRACT_ADDRESS;
  };

  const getContractAddressInfo = () => {
    if (customContractAddress) {
      return { address: customContractAddress, type: "custom" };
    }
    // 无论是本地存储的默认地址，还是 .env 的兜底地址，统一显示为默认地址
    return {
      address: defaultContractAddress || FALLBACK_SBT_CONTRACT_ADDRESS,
      type: "default"
    };
  };

  return {
    customContractAddress,
    defaultContractAddress,
    localStorageEnabled,
    updateContractAddress,
    updateDefaultContractAddress,
    resetContractAddress,
    resetToSystemDefault,
    getContractAddress,
    getContractAddressInfo,
  };
};