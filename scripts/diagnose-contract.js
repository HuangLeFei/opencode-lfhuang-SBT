const { ethers } = require("hardhat");

async function main() {
  console.log("=== SBT合约诊断工具 ===\n");

  const contractAddress = "0x67aE13a3BB6de244E4ff021Ece2711781E0F9710";
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  
  console.log("1. 连接到网络...");
  try {
    await provider.getNetwork();
    console.log("   ✓ 网络连接成功");
  } catch (error) {
    console.error("   ✗ 网络连接失败:", error.message);
    return;
  }

  console.log("\n2. 检查合约是否存在...");
  try {
    const code = await provider.getCode(contractAddress);
    if (code === "0x") {
      console.error("   ✗ 合约不存在");
      return;
    }
    console.log("   ✓ 合约存在");
    console.log(`   字节码长度: ${code.length}`);
  } catch (error) {
    console.error("   ✗ 检查失败:", error.message);
    return;
  }

  console.log("\n3. 获取合约基本信息...");
  try {
    const abi = [
      "function name() external view returns (string)",
      "function symbol() external view returns (string)",
      "function totalSupply() external view returns (uint256)"
    ];
    const contract = new ethers.Contract(contractAddress, abi, provider);
    
    const name = await contract.name();
    const symbol = await contract.symbol();
    const totalSupply = await contract.totalSupply();
    
    console.log(`   名称: ${name}`);
    console.log(`   符号: ${symbol}`);
    console.log(`   总供应量: ${totalSupply.toString()}`);
  } catch (error) {
    console.error("   ✗ 获取基本信息失败:", error.message);
  }

  console.log("\n4. 测试mint函数...");
  try {
    const [signer] = await ethers.getSigners();
    const abi = [
      "function mint(string memory name, string memory description, string memory image) external",
      "function hasSBT(address owner) external view returns (bool)"
    ];
    const contract = new ethers.Contract(contractAddress, abi, signer);
    
    const testAddress = await signer.getAddress();
    console.log(`   测试地址: ${testAddress}`);
    
    const hasSBT = await contract.hasSBT(testAddress);
    console.log(`   是否有SBT: ${hasSBT}`);
    
    if (!hasSBT) {
      console.log("   尝试静态调用mint...");
      try {
        const result = await contract.mint.staticCall(
          "测试名称",
          "测试描述",
          ""
        );
        console.log("   ✓ 静态调用成功");
      } catch (error) {
        console.error("   ✗ 静态调用失败:");
        console.error(`      错误代码: ${error.code}`);
        console.error(`      错误消息: ${error.message}`);
        if (error.data) {
          console.error(`      错误数据: ${error.data}`);
        }
        if (error.reason) {
          console.error(`      错误原因: ${error.reason}`);
        }
        
        console.log("\n5. 分析错误数据...");
        if (error.data && error.data.startsWith("0x")) {
          const selector = error.data.substring(0, 10);
          console.log(`   错误选择器: ${selector}`);
          console.log(`   可能的函数签名: keccak256("Error(string)")[0:4]`);
          console.log(`   可能的函数签名: keccak256("Panic(uint256)")[0:4]`);
        }
      }
    } else {
      console.log("   该地址已有SBT，跳过mint测试");
    }
  } catch (error) {
    console.error("   ✗ 测试失败:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("诊断失败:", error);
    process.exit(1);
  });
