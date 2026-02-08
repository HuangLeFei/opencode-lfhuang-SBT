# 智能合约部署指南

## 📋 前置要求

1. 安装Node.js (v16+)
2. 安装MetaMask钱包
3. 准备测试以太坊（Sepolia测试网）

## 🛠️ 安装Hardhat工具

如果需要部署智能合约，请单独安装Hardhat：

```bash
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox dotenv
```

## 📝 环境配置

创建 `.env` 文件：

```env
# Sepolia测试网RPC URL
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID

# 钱包私钥（警告：不要提交到版本控制！）
PRIVATE_KEY=your_private_key_here

# Etherscan API Key（用于合约验证）
ETHERSCAN_API_KEY=your_etherscan_api_key_here
```

## 🚀 部署步骤

### 1. 编译合约

```bash
npx hardhat compile
```

### 2. 部署到Sepolia测试网

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

### 3. 验证合约（可选）

```bash
npx hardhat verify --network sepolia YOUR_CONTRACT_ADDRESS
```

## 📄 合约源码

SBT合约位于：`contracts/SBT.sol`

主要功能：

- `mint(name, description, image)`: 铸造SBT
- `hasSBT(address)`: 检查地址是否拥有SBT
- `getSBT(address)`: 获取地址的SBT信息
- 禁用转账和授权功能（灵魂绑定特性）

## 🔄 更新前端配置

部署成功后，更新 `src/utils/contract.js` 中的合约地址：

```javascript
export const SBT_CONTRACT_ADDRESS = "0x..."; // 你的合约地址
```

## 🌐 获取测试ETH

1. 访问 [Sepolia Faucet](https://sepoliafaucet.com/)
2. 输入你的钱包地址
3. 获取测试ETH用于部署和交互

## ⚠️ 安全提醒

- 永远不要在代码中暴露私钥
- 在测试网上充分测试后再部署到主网
- 仔细检查合约代码的安全性
- 考虑进行专业审计

## 📞 技术支持

如果部署遇到问题，可以：

1. 检查网络连接和RPC配置
2. 确认账户有足够的ETH
3. 查看Hardhat日志输出
4. 参考官方Hardhat文档
