// 测试 localStorage 存储和读取默认合约地址的逻辑
const DEFAULT_CONTRACT_KEY = "sbt_default_contract_address";

// 模拟 localStorage
const localStorage = {
  data: {},
  getItem(key) {
    return this.data[key] || null;
  },
  setItem(key, value) {
    this.data[key] = value;
  },
  removeItem(key) {
    delete this.data[key];
  }
};

// 测试函数
function testDefaultContractAddress() {
  console.log("=== 测试默认合约地址存储和读取 ===");
  
  // 初始状态
  console.log("1. 初始状态:");
  console.log("localStorage 中的默认地址:", localStorage.getItem(DEFAULT_CONTRACT_KEY));
  
  // 测试保存默认地址
  const testAddress = "0x041c166A94697f781214cA5325EdF1748DA7feB6";
  console.log("\n2. 保存默认地址:", testAddress);
  localStorage.setItem(DEFAULT_CONTRACT_KEY, testAddress);
  console.log("localStorage 中的默认地址:", localStorage.getItem(DEFAULT_CONTRACT_KEY));
  
  // 测试读取默认地址
  console.log("\n3. 读取默认地址:");
  const savedAddress = localStorage.getItem(DEFAULT_CONTRACT_KEY);
  console.log("读取到的默认地址:", savedAddress);
  console.log("地址是否一致:", savedAddress === testAddress);
  
  // 测试移除默认地址
  console.log("\n4. 移除默认地址:");
  localStorage.removeItem(DEFAULT_CONTRACT_KEY);
  console.log("localStorage 中的默认地址:", localStorage.getItem(DEFAULT_CONTRACT_KEY));
  
  console.log("\n=== 测试完成 ===");
}

// 运行测试
testDefaultContractAddress();