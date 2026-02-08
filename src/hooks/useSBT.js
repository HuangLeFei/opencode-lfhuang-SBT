import { useState, useCallback } from "react";
import { ethers } from "ethers";
import { getContract, waitForTransaction } from "../utils/web3";
import { SBT_ABI } from "../constants/contracts";
import { useContractAddress } from "./useContractAddress";

export const useSBT = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const { getContractAddress } = useContractAddress();
  const currentContractAddress = getContractAddress();

  const getContractInstance = useCallback((signer, contractAddress = currentContractAddress) => {
    if (!signer) throw new Error("钱包未连接");
    return getContract(contractAddress, SBT_ABI, signer);
  }, [currentContractAddress]);

  const mintSBT = useCallback(
    async (name, description, image, signer, provider, contractAddress = currentContractAddress) => {
      setIsLoading(true);
      setError(null);

      try {
        // 检查网络连接
        if (!provider) {
          throw new Error("网络提供者不可用");
        }

        const network = await provider.getNetwork();
        console.log("当前网络:", network);

        const contract = getContractInstance(signer, contractAddress);
        console.log("合约地址:", contractAddress);
        console.log("铸造参数:", { name, description, image });

        // 先检查是否已有SBT
        const userAddress = await signer.getAddress();
        console.log("用户地址:", userAddress);
        const hasExistingSBT = await contract.hasSBT(userAddress);
        console.log("是否已有SBT:", hasExistingSBT);

        if (hasExistingSBT) {
          throw new Error("该地址已经拥有SBT，每个地址只能铸造一个");
        }

        // 检查余额
        const balance = await provider.getBalance(userAddress);
        console.log("账户余额:", ethers.formatEther(balance), "ETH");

        // 直接发送交易，不重试
        const tx = await contract.mint(name, description, image);

        console.log("交易哈希:", tx.hash);
        console.log("交易详情:", tx);

        const receipt = await waitForTransaction(tx.hash, provider);

        if (receipt.status === 1) {
          return {
            success: true,
            transactionHash: receipt.hash,
            blockNumber: receipt.blockNumber,
          };
        } else {
          throw new Error("交易失败");
        }
      } catch (err) {
        let errorMessage = "铸造失败";

        if (err.code === 'CALL_EXCEPTION' || err.message?.includes("execution reverted")) {
          errorMessage = `合约调用失败，可能原因：
1. 该地址已经拥有SBT
2. 参数验证失败（名称或描述为空）
3. 合约逻辑错误`;

          // 尝试解析错误数据
          if (err.data) {
            console.error("合约错误数据:", err.data);
          }
        } else if (err.code === -32603 || err.message?.includes("Failed to fetch") || err.message?.includes("too many errors")) {
          errorMessage = `RPC服务繁忙，请：
1. 等待几秒后重试
2. 检查RPC端点是否正常
3. 确认MetaMask连接到正确的私有链`;
        } else if (err.message?.includes("insufficient funds")) {
          errorMessage = "余额不足，无法支付Gas费用";
        } else if (err.message?.includes("user rejected")) {
          errorMessage = "用户取消了交易";
        } else if (err.message) {
          errorMessage = err.message;
        }

        console.error("铸造错误详情:", err);
        setError(errorMessage);
        return { success: false, error: errorMessage };
      } finally {
        setIsLoading(false);
      }
    },
    [getContractInstance],
  );

  const hasSBT = useCallback(
    async (address, signer, contractAddress = currentContractAddress) => {
      try {
        const contract = getContractInstance(signer, contractAddress);
        const hasToken = await contract.hasSBT(address);
        return hasToken;
      } catch (err) {
        console.error("检查SBT失败:", err);
        if (err.code === -32603 || err.message?.includes("Failed to fetch")) {
          console.error("网络连接问题，请检查MetaMask网络配置");
        }
        return false;
      }
    },
    [getContractInstance],
  );

  const getSBT = useCallback(
    async (address, signer, contractAddress = currentContractAddress) => {
      try {
        const contract = getContractInstance(signer, contractAddress);
        const sbt = await contract.getSBT(address);
        console.log("获取SBT原始数据:", sbt);

        // 验证数据
        if (!sbt) {
          console.error("SBT数据为空");
          return null;
        }

        console.log("SBT字段检查 (5个值):");
        console.log("- sbt[0] (name):", sbt[0]);
        console.log("- sbt[1] (description):", sbt[1]);
        console.log("- sbt[2] (image):", sbt[2]);
        console.log("- sbt[3] (tokenId):", sbt[3]);
        console.log("- sbt[4] (mintedAt):", sbt[4]);

        // 解析5个返回值
        const name = sbt[0] || "";
        const description = sbt[1] || "";
        const image = sbt[2] || "";
        const tokenId = Number(sbt[3] || 0);
        const mintedAt = Number(sbt[4] || 0);

        // 使用 ownerOf 查询所有者地址
        let owner = address;
        if (tokenId > 0) {
          try {
            owner = await contract.ownerOf(tokenId);
            console.log(`使用 ownerOf(${tokenId}) 查询到的所有者:`, owner);
          } catch (err) {
            console.error("ownerOf 查询失败，使用默认地址:", err);
            owner = address;
          }
        } else {
          console.log("tokenId 为 0，使用传入的地址作为所有者");
        }

        console.log("处理后的数据:", { name, description, image, tokenId, owner, mintedAt });

        return {
          name,
          description,
          image,
          tokenId,
          owner,
          mintedAt,
        };
      } catch (err) {
        console.error("获取SBT失败:", err);
        if (err.code === -32603 || err.message?.includes("Failed to fetch")) {
          console.error("网络连接问题，请检查MetaMask网络配置");
        }
        return null;
      }
    },
    [getContractInstance],
  );

  const getTokenURI = useCallback(
    async (tokenId, signer, contractAddress = currentContractAddress) => {
      try {
        const contract = getContractInstance(signer, contractAddress);
        const tokenURI = await contract.tokenURI(tokenId);
        return tokenURI;
      } catch (err) {
        console.error("获取tokenURI失败:", err);
        return null;
      }
    },
    [getContractInstance],
  );

  return {
    mintSBT,
    hasSBT,
    getSBT,
    getTokenURI,
    isLoading,
    error,
  };
};
