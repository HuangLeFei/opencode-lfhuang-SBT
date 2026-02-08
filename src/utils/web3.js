import { ethers } from "ethers";

export const connectWallet = async () => {
  if (typeof window.ethereum === "undefined") {
    throw new Error("请安装 MetaMask 钱包");
  }

  try {
    // 检查是否有正在进行的权限请求
    try {
      const accounts = await window.ethereum.request({
        method: "eth_accounts",
      });

      // 如果已经有账户，直接使用
      if (accounts.length > 0) {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const address = await signer.getAddress();
        return { provider, signer, address };
      }
    } catch (error) {
      console.log("检查账户失败，尝试请求权限:", error.message);
    }

    // 请求账户权限
    await window.ethereum.request({ method: "eth_requestAccounts" });
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const address = await signer.getAddress();

    return { provider, signer, address };
  } catch (error) {
    if (error.message?.includes("already pending")) {
      throw new Error("请等待当前的权限请求完成，或刷新页面重试");
    }
    throw new Error("钱包连接失败: " + error.message);
  }
};

export const getContract = (address, abi, signer) => {
  return new ethers.Contract(address, abi, signer);
};

export const formatAddress = (address) => {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const formatBalance = (balance) => {
  return parseFloat(ethers.formatEther(balance)).toFixed(4);
};

export const waitForTransaction = async (hash, provider) => {
  try {
    const receipt = await provider.waitForTransaction(hash, 1, 300000); // 增加到300秒
    return receipt;
  } catch (error) {
    throw new Error("交易确认失败: " + error.message);
  }
};
