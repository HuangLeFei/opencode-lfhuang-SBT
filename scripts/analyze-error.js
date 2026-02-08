const { ethers } = require("hardhat");

async function main() {
  console.log("=== 错误分析工具 ===\n");

  // 错误选择器
  const errorSelector = "0x7e273289";
  const errorData = "0x7e2732890000000000000000000000000000000000000000000000000000000001";

  console.log("1. 错误数据:", errorData);
  console.log("   错误选择器:", errorSelector);
  console.log("   参数:", errorData.substring(10));

  console.log("\n2. 常见错误选择器:");
  console.log("   Error(string): 0x08c379a0");
  console.log("   Panic(uint256): 0x4e487e71");

  console.log("\n3. 尝试解码错误...");
  
  // 尝试使用不同的ABI来解码
  const abis = [
    ["function Error(string)"],
    ["function Panic(uint256)"],
    ["function CustomError(uint256)"],
    ["function UnknownError(bytes)"]
  ];

  for (const abi of abis) {
    try {
      const iface = new ethers.Interface(abi);
      const decoded = iface.parseError(errorData);
      console.log(`   ✓ 使用ABI [${abi[0]}] 解码成功:`);
      console.log(`     名称: ${decoded.name}`);
      console.log(`     参数: ${decoded.args}`);
      break;
    } catch (error) {
      console.log(`   ✗ 使用ABI [${abi[0]}] 解码失败`);
    }
  }

  console.log("\n4. 检查是否为函数调用结果...");
  // 这个错误数据可能是一个函数调用的返回值
  // 让我们检查一下合约的某些函数
  
  const contractAddress = "0x67aE13a3BB6de244E4ff021Ece2711781E0F9710";
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  
  try {
    // 检查合约是否存在
    const code = await provider.getCode(contractAddress);
    console.log(`   合约字节码长度: ${code.length}`);
    
    if (code !== "0x") {
      console.log("\n5. 尝试获取合约函数...");
      const abi = [
        "function name() external view returns (string)",
        "function symbol() external view returns (string)",
        "function totalSupply() external view returns (uint256)",
        "function balanceOf(address owner) external view returns (uint256)"
      ];
      
      const contract = new ethers.Contract(contractAddress, abi, provider);
      
      try {
        const name = await contract.name();
        console.log(`   名称: ${name}`);
      } catch (error) {
        console.log(`   获取名称失败: ${error.message}`);
      }
      
      try {
        const symbol = await contract.symbol();
        console.log(`   符号: ${symbol}`);
      } catch (error) {
        console.log(`   获取符号失败: ${error.message}`);
      }
    }
  } catch (error) {
    console.log(`   检查失败: ${error.message}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("分析失败:", error);
    process.exit(1);
  });
