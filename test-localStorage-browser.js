// 测试浏览器 localStorage 的实际行为
// 这个脚本模拟了 useContractAddress hook 的核心逻辑

const DEFAULT_CONTRACT_KEY = "sbt_default_contract_address";
const CUSTOM_CONTRACT_KEY = "sbt_custom_contract_address";

// 测试函数
async function testLocalStorageBehavior() {
  console.log("=== 测试浏览器 localStorage 实际行为 ===");
  
  // 清除所有存储的数据
  localStorage.clear();
  console.log("1. 清除所有数据后:");
  console.log("默认地址:", localStorage.getItem(DEFAULT_CONTRACT_KEY));
  console.log("自定义地址:", localStorage.getItem(CUSTOM_CONTRACT_KEY));
  
  // 测试保存默认地址
  const testAddress = "0x041c166A94697f781214cA5325EdF1748DA7feB6";
  console.log("\n2. 保存默认地址:", testAddress);
  localStorage.setItem(DEFAULT_CONTRACT_KEY, testAddress);
  console.log("默认地址:", localStorage.getItem(DEFAULT_CONTRACT_KEY));
  console.log("保存成功:", localStorage.getItem(DEFAULT_CONTRACT_KEY) === testAddress);
  
  // 测试读取默认地址
  console.log("\n3. 读取默认地址:");
  const savedAddress = localStorage.getItem(DEFAULT_CONTRACT_KEY);
  console.log("读取到的默认地址:", savedAddress);
  console.log("地址是否一致:", savedAddress === testAddress);
  
  // 测试页面刷新后是否仍然存在
  console.log("\n4. 模拟页面刷新:");
  // 这里我们不实际刷新页面，而是重新读取 localStorage
  const refreshedAddress = localStorage.getItem(DEFAULT_CONTRACT_KEY);
  console.log("刷新后读取到的默认地址:", refreshedAddress);
  console.log("地址是否仍然存在:", refreshedAddress === testAddress);
  
  // 测试移除默认地址
  console.log("\n5. 移除默认地址:");
  localStorage.removeItem(DEFAULT_CONTRACT_KEY);
  console.log("默认地址:", localStorage.getItem(DEFAULT_CONTRACT_KEY));
  console.log("移除成功:", localStorage.getItem(DEFAULT_CONTRACT_KEY) === null);
  
  console.log("\n=== 测试完成 ===");
}

// 运行测试
testLocalStorageBehavior();