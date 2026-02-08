const { ethers } = require("hardhat");

async function main() {
  console.log("重新部署SBT合约...");

  // 获取合约工厂
  const SBT = await ethers.getContractFactory("SBT");

  // 部署合约
  const sbt = await SBT.deploy();

  console.log("合约部署中...");
  await sbt.waitForDeployment();

  const contractAddress = await sbt.getAddress();
  console.log("SBT合约部署成功！");
  console.log("合约地址:", contractAddress);

  // 验证基本功能
  console.log("验证合约功能...");
  const name = await sbt.name();
  const symbol = await sbt.symbol();

  console.log("合约名称:", name);
  console.log("合约符号:", symbol);

  // 测试铸造功能
  const [deployer] = await ethers.getSigners();
  console.log("测试账户:", deployer.address);

  // 检查是否有SBT
  const hasSBT = await sbt.hasSBT(deployer.address);
  console.log("铸造前是否有SBT:", hasSBT);

  if (!hasSBT) {
    console.log("开始铸造测试SBT...");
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
      console.log("SBT信息:");
      console.log("  名称:", sbtInfo[0]);
      console.log("  描述:", sbtInfo[1]);
      console.log("  图片:", sbtInfo[2]);
      console.log("  TokenId:", sbtInfo[3].toString());
      console.log("  铸造时间:", sbtInfo[4].toString());

    } catch (error) {
      console.error("铸造失败:", error.message);
    }
  }

  console.log("请将以下地址复制到 src/utils/contract.js:");
  console.log(contractAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("部署失败:", error);
    process.exit(1);
  });