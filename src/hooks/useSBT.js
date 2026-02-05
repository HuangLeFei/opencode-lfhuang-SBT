import { useState, useCallback } from 'react'
import { getContract, waitForTransaction } from '../utils/web3'
import { SBT_ABI, SBT_CONTRACT_ADDRESS } from '../utils/contract'

export const useSBT = (signer, provider) => {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const getContractInstance = useCallback(() => {
    if (!signer) throw new Error('钱包未连接')
    return getContract(SBT_CONTRACT_ADDRESS, SBT_ABI, signer)
  }, [signer])

  const mintSBT = useCallback(async (name, description, image) => {
    setIsLoading(true)
    setError(null)

    try {
      const contract = getContractInstance()
      
      const tx = await contract.mint(name, description, image)
      const receipt = await waitForTransaction(tx.hash, provider)
      
      if (receipt.status === 1) {
        return {
          success: true,
          transactionHash: receipt.hash,
          blockNumber: receipt.blockNumber
        }
      } else {
        throw new Error('交易失败')
      }
    } catch (err) {
      const errorMessage = err.message || '铸造失败'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setIsLoading(false)
    }
  }, [getContractInstance, provider])

  const hasSBT = useCallback(async (address) => {
    try {
      const contract = getContractInstance()
      const hasToken = await contract.hasSBT(address)
      return hasToken
    } catch (err) {
      console.error('检查SBT失败:', err)
      return false
    }
  }, [getContractInstance])

  const getSBT = useCallback(async (address) => {
    try {
      const contract = getContractInstance()
      const sbt = await contract.getSBT(address)
      return {
        name: sbt[0],
        description: sbt[1], 
        image: sbt[2],
        tokenId: Number(sbt[3]),
        owner: sbt[4],
        mintedAt: Number(sbt[5])
      }
    } catch (err) {
      console.error('获取SBT失败:', err)
      return null
    }
  }, [getContractInstance])

  const getTokenURI = useCallback(async (tokenId) => {
    try {
      const contract = getContractInstance()
      const tokenURI = await contract.tokenURI(tokenId)
      return tokenURI
    } catch (err) {
      console.error('获取tokenURI失败:', err)
      return null
    }
  }, [getContractInstance])

  return {
    mintSBT,
    hasSBT,
    getSBT,
    getTokenURI,
    isLoading,
    error
  }
}