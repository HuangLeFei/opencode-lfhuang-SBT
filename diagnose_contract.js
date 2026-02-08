const { ethers } = require("ethers");
require("dotenv").config();

async function main() {
    const rpcUrl = process.env.PRIVATE_RPC_URL || "http://127.0.0.1:8545";
    const address = process.env.VITE_SBT_CONTRACT_ADDRESS;

    console.log(`Connecting to RPC: ${rpcUrl}`);
    console.log(`Checking address: ${address}`);

    try {
        const provider = new ethers.JsonRpcProvider(rpcUrl);
        const code = await provider.getCode(address);

        if (code === "0x") {
            console.error("ERROR: No code found at address. The contract is NOT deployed on this network at this address.");
            return;
        }

        console.log(`Code found at address (length: ${code.length})`);

        // Try calling hasSBT for a dummy address
        const abi = ["function hasSBT(address owner) external view returns (bool)"];
        const contract = new ethers.Contract(address, abi, provider);
        const result = await contract.hasSBT("0x0000000000000000000000000000000000000000");
        console.log(`hasSBT call success: ${result}`);

    } catch (err) {
        console.error("DIAGNOSTIC FAILED:", err.message);
    }
}

main();
