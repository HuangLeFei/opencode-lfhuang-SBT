const { ethers } = require("hardhat");

async function main() {
  console.log("测试SBT合约...");
  
  // 获取已部署的合约
  const SBT = await ethers.getContractFactory("SBT");
  const sbt = await SBT.attach("0x5FbDB2315678afecb367f032d93F642f64180aa3");
  
  // 获取测试账户
  const [deployer] = await ethers.getSigners();
  console.log("测试账户:", deployer.address);
  
  // 检查是否有SBT
  const hasSBT = await sbt.hasSBT(deployer.address);
  console.log("是否有SBT:", hasSBT);
  
  // 尝试铸造SBT
  if (!hasSBT) {
    console.log("开始铸造SBT...");
    try {
      const mintTx = await sbt.mint(
        "测试SBT",
        "这是一个测试用的灵魂绑定代币",
        "https://example.com/test.png"
      );
      await mintTx.wait();
      console.log("铸造成功！");
      
      // 检查铸造后的状态
      const hasSBTAfter = await sbt.hasSBT(deployer.address);
      console.log("铸造后是否有SBT:", hasSBTAfter);
      
      // 获取SBT信息
      const sbtInfo = await sbt.getSBT(deployer.address);
      console.log("SBT信息:", sbtInfo);
      
    } catch (error) {
      console.error("铸造失败:", error.message);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("测试失败:", error);
    process.exit(1);
  });