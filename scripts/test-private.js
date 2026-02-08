const { ethers } = require("hardhat");

async function main() {
  console.log("连接私有链上的SBT合约...");

  // 合约地址
  const contractAddress = process.env.SBT_CONTRACT_ADDRESS_PRIVATE || "0x67aE13a3BB6de244E4ff021Ece2711781E0F9710";
  
  // 获取合约实例
  const SBT = await ethers.getContractFactory("SBT");
  const sbt = SBT.attach(contractAddress);

  console.log("合约地址:", contractAddress);

  try {
    // 验证合约功能
    console.log("验证合约基本功能...");
    const name = await sbt.name();
    const symbol = await sbt.symbol();
    const totalSupply = await sbt.totalSupply();

    console.log("合约名称:", name);
    console.log("合约符号:", symbol);
    console.log("总供应量:", totalSupply.toString());

    // 示例：铸造一个SBT
    console.log("铸造测试SBT...");
    const mintTx = await sbt.mint(
      "测试SBT",
      "这是一个测试灵魂绑定代币",
      "https://example.com/test-sbt.png",
    );

    await mintTx.wait();
    console.log("测试SBT铸造成功！");

    const newTotalSupply = await sbt.totalSupply();
    console.log("铸造后总供应量:", newTotalSupply.toString());

    // 获取最新代币信息
    const tokenId = newTotalSupply - 1;
    const tokenURI = await sbt.tokenURI(tokenId);
    console.log("代币", tokenId, "的URI:", tokenURI);

  } catch (error) {
    console.error("操作失败:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("脚本执行失败:", error);
    process.exit(1);
  });