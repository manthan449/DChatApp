import ChatApp from "./ChatApp.json";

export const ChatAppAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

export const ChatAppABI = ChatApp.abi;

export const networkConfig = {
  chainId: "0x7A69",
  chainName: "Hardhat Localhost",
  nativeCurrency: {
    name: "ETH",
    symbol: "ETH",
    decimals: 18
  },
  rpcUrls: ["http://127.0.0.1:8545"],
  blockExplorerUrls: []
};