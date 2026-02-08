const { ethers } = require("hardhat");

/**
 * 读取链上SBT数据
 * 运行命令：
 * npx hardhat run scripts/read_sbt_data.js --network sepolia
 */
async function main() {
    const contractAddress = "0xEA31D6E62Ff79d5553b44947D6851E51cCF02CA3";
    console.log(`Connecting to SBT contract at: ${contractAddress}`);

    // 获取合约实例 (假设已经编译过，可以使用 ContractFactory 或 getContractAt)
    // 如果没有本地编译好的文件，可以手动提供 ABI
    const SBT = await ethers.getContractFactory("SBT");
    const sbt = await SBT.attach(contractAddress);

    try {
        console.log("\n--- 合约基本信息 ---");
        const name = await sbt.name();
        const symbol = await sbt.symbol();
        const totalSupply = await sbt.totalSupply();
        const owner = await sbt.owner();

        console.log(`名称: ${name}`);
        console.log(`符号: ${symbol}`);
        console.log(`当前发行总量: ${totalSupply.toString()}`);
        console.log(`管理员地址: ${owner}`);

        // 如果提供了参数，则查询指定地址的 SBT 信息
        const targetAddress = process.argv[2] || owner;
        console.log(`\n--- 查询地址信息: ${targetAddress} ---`);

        const hasSBT = await sbt.hasSBT(targetAddress);
        console.log(`是否拥有 SBT: ${hasSBT}`);

        if (hasSBT) {
            const details = await sbt.getSBT(targetAddress);
            console.log(`Token ID: ${details.tokenId.toString()}`);
            console.log(`SBT 名称: ${details.name}`);
            console.log(`SBT 描述: ${details.description}`);
            console.log(`图片链接: ${details.image}`);
            console.log(`铸造时间: ${new Date(Number(details.mintedAt) * 1000).toLocaleString()}`);

            const uri = await sbt.tokenURI(details.tokenId);
            console.log(`\nToken URI (Base64): ${uri}`);
        } else {
            console.log("该地址尚未铸造 SBT。");
        }

    } catch (error) {
        console.error("读取链上数据失败:", error.message);
        console.log("\n提示: 请确保你连接到了正确的网络 (使用 --network 参数)");
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
