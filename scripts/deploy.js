const { ethers } = require("hardhat");

async function main() {
  console.log("开始部署SBT合约...");

  // 获取合约工厂
  const SBT = await ethers.getContractFactory("SBT");
  
  // 部署合约
  const sbt = await SBT.deploy();
  
  console.log("合约部署中...");
  await sbt.waitForDeployment();
  
  const contractAddress = await sbt.getAddress();
  console.log("SBT合约部署成功！");
  console.log("合约地址:", contractAddress);
  
  // 验证合约功能
  console.log("验证合约基本功能...");
  const name = await sbt.name();
  const symbol = await sbt.symbol();
  
  console.log("合约名称:", name);
  console.log("合约符号:", symbol);
  
  // 示例：铸造一个SBT
  console.log("铸造示例SBT...");
  const mintTx = await sbt.mint(
    "示例SBT",
    "这是一个示例灵魂绑定代币",
    "https://example.com/sbt-image.png"
  );
  
  await mintTx.wait();
  console.log("示例SBT铸造成功！");
  
  const totalSupply = await sbt.totalSupply();
  console.log("总供应量:", totalSupply.toString());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("部署失败:", error);
    process.exit(1);
  });