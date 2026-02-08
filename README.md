# 🪪 SBT 灵魂绑定代币铸造 DApp

[![Solidity](https://img.shields.io/badge/Solidity-%5E0.8.20-blue)](https://soliditylang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-Latest-646CFF)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.0-38B2AC)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

一个基于 **React** 和 **Solidity** 构建的高级 SBT (Soul Bound Token) 灵魂绑定代币铸造 DApp。本项目通过去中心化的方式，允许用户铸造代表其身份、成就或属性且**不可转让**的独特代币。

## ✨ 核心特性

- 🔒 **灵魂绑定 (Soulbound)**: 通过底层合约逻辑彻底禁用转账、授权等功能，确保代币与地址永久绑定。
- 🆔 **唯一性约束**: 强制执行“一地址一 SBT”原则，作为纯净的链上身份标识。
- 🖼️ **动态元数据**: 支持链上存储名称、描述及图片 URL，并生成 Base64 编码的链上 JSON。
- 🛠️ **全生命周期管理**: 支持用户自主销毁 (Burn) 及管理员特殊权限管理。
- 🎨 **极致 UI/UX**: 基于 Tailwind CSS 的响应式设计，提供丝滑的钱包连接与操作反馈。

## 🚀 快速开始

### 1. 环境准备

确保您的系统中已安装 [Node.js](https://nodejs.org/) (推荐 v18+)。

```bash
# 克隆项目 (如有) 或进入目录
cd opencode-lfhuang-SBT

# 安装配套依赖
npm install
```

### 2. 构建与开发

```bash
# 启动前端开发服务器 (Vite)
npm run dev
```
访问 [http://localhost:3000](http://localhost:3000) 即可开始使用。

---

## ⛓️ 智能合约开发

本项目使用 **Hardhat** 作为合约开发环境。

### 1. 编译合约
```bash
npx hardhat compile
```

### 2. 部署指南

1. **配置环境**: 复制 `.env.example` 为 `.env` 并填入私钥与 RPC 节点。
2. **执行部署**:
```bash
# 部署到 Sepolia 测试网
npx hardhat run scripts/deploy.js --network sepolia
```

### 3. 合约核心安全设计

| 特性 | 实现方式 | 状态 |
| :--- | :--- | :--- |
| **不可转让性** | 重写 `_update` 函数，拦截非零地址间的划转 | ✅ 已实现 |
| **权限隔离** | 禁用 `approve` 与 `setApprovalForAll` | ✅ 已实现 |
| **存储安全** | 基于 OpenZeppelin 的工业级标准构建 | ✅ 已实现 |

---

## 📦 项目结构

```text
.
├── contracts/           # 🏢 Solidity 智能合约 (SBT.sol)
├── scripts/            # 📜 部署与自动化交互脚本
├── src/                # 💻 前端应用源码 (React + Vite)
│   ├── components/     # UI 核心组件
│   ├── constants/      # 合约 ABI 与部署地址配置
│   ├── hooks/          # Web3 逻辑封装 (useWallet, useSBT)
│   └── styles/         # 全局样式配置
├── artifacts/          # 🏗️ 编译产物 (由 Hardhat 自动生成)
├── test/               # 🧪 合约单元测试
├── hardhat.config.js    # Hardhat 核心配置
└── README.md           # 本文档
```

## 🛠️ 技术栈

- **Frontend**: React 18, Vite, Ethers.js / Web3.js
- **Styling**: Tailwind CSS, Lucide Icons
- **Blockchain**: Solidity 0.8.20, Hardhat, OpenZeppelin
- **Storage**: On-chain Base64 Metadata

## ❓ 常见问题 (FAQ)

**Q: 为什么我无法发送我的 SBT？**  
A: SBT 的本质是灵魂绑定，它不具备转账功能。这意味着它无法在 OpenSea 等平台上挂单交易，是您身份的永久证明。

**Q: 我可以更新 SBT 的信息吗？**  
A: 为了保证信息的不可篡改性，铸造后的元数据将永久记录在区块链上。如需修改，通常需要先销毁 (Burn) 原有 SBT 后重新铸造。

**Q: 支持哪些钱包？**  
A: 理论上支持所有主流浏览器插件钱包（如 MetaMask, OKX Wallet）及移动端浏览器（通过 Web3 注入）。

---

## 📄 许可证

本项目遵循 [MIT 许可证](LICENSE)。

> [!NOTE]
> 开发建议：请务必先在 Sepolia 或 Arbitrum Sepolia 等测试网完成所有业务邏輯测试，再通过 `scripts/deploy.js` 部署至生产环境。
