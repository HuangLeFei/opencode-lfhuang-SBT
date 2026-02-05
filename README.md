# SBT 灵魂绑定代币铸造 DApp

一个基于React和以太坊的SBT(Soul Bound Token)灵魂绑定代币铸造去中心化应用。

## 🚀 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 启动开发服务器
```bash
npm run dev
```

### 3. 在浏览器中打开
访问 [http://localhost:3000](http://localhost:3000)

## 📋 使用指南

### 连接钱包
1. 确保已安装MetaMask钱包
2. 点击"连接钱包"按钮
3. 授权连接到DApp

### 铸造SBT
1. 连接钱包后，在铸造页面填写SBT信息：
   - **名称**: 为您的SBT起一个独特的名称
   - **描述**: 描述SBT代表的身份或成就
   - **图片**: 可选的图片URL
2. 点击"铸造SBT"按钮
3. 在MetaMask中确认交易

### 查看SBT
- 切换到"查看"标签页
- 查看已铸造的SBT详情
- 包含Token ID、铸造时间等信息

## 🎯 功能特性

- 🔗 **钱包连接**: 支持MetaMask等以太坊钱包
- 🎯 **SBT铸造**: 每个地址可铸造一个独特的灵魂绑定代币
- 👁️ **SBT查看**: 查看已铸造的SBT详情
- 📱 **响应式设计**: 完美适配桌面端和移动端
- 🎨 **现代UI**: 基于Tailwind CSS的精美界面

## 🛠️ 技术栈

- **前端**: React 18 + Vite
- **样式**: Tailwind CSS + Lucide Icons
- **区块链**: Ethers.js + Web3.js
- **智能合约**: Solidity (SBT合约)

## 📦 项目结构

```
sbt-mint-dapp/
├── src/
│   ├── components/       # React组件
│   │   ├── Header.jsx
│   │   ├── WalletConnect.jsx
│   │   ├── SBTMint.jsx
│   │   └── SBTView.jsx
│   ├── hooks/           # 自定义Hooks
│   │   ├── useWallet.js
│   │   └── useSBT.js
│   ├── utils/           # 工具函数
│   │   ├── web3.js
│   │   └── contract.js
│   └── styles/          # 样式文件
├── contracts/           # 智能合约（可选）
└── README.md           # 项目文档
```

## 🔒 SBT特性

- ✅ **灵魂绑定**: 一旦铸造，无法转移或交易
- ✅ **唯一性**: 每个地址只能拥有一个SBT
- ✅ **永久性**: 信息永久记录在区块链上
- ✅ **身份标识**: 代表您在区块链上的独特身份

## 🌐 网络支持

- **Ethereum Mainnet**: 主网
- **Sepolia Testnet**: 测试网（推荐用于开发）

## 📝 开发命令

```bash
# 开发
npm run dev

# 构建
npm run build

# 预览
npm run preview

# 代码检查
npm run lint

# 代码格式化
npm run format
```

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

本项目采用 MIT 许可证。

## ❓ 常见问题

### Q: 什么是SBT？
A: SBT(Soul Bound Token)是灵魂绑定代币，一旦铸造就无法转移，代表用户的身份和成就。

### Q: 每个地址可以铸造多少个SBT？
A: 每个地址只能铸造一个SBT。

### Q: 铸造SBT需要多少Gas费用？
A: Gas费用取决于网络拥堵情况，一般在测试网上费用很低。

### Q: 支持哪些钱包？
A: 目前支持MetaMask，未来会添加更多钱包支持。

### Q: SBT信息可以修改吗？
A: 不可以，SBT一旦铸造，信息将永久记录在区块链上，无法修改。

---

**注意**: 请在测试网上进行开发和测试，不要在主网上随意操作。