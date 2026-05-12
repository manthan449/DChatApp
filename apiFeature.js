import Web3Modal from "web3modal";
import { ethers } from "ethers";
import { ChatAppAddress, ChatAppABI } from "../Context/constants";

// ================= CHECK WALLET =================
export const checkIfWalletConnected = async () => {
  try {
    if (!window.ethereum) {
      console.log("Please install MetaMask");
      return null;
    }

    const accounts = await window.ethereum.request({
      method: "eth_accounts",
    });

    if (accounts.length === 0) {
      console.log("No account found");
      return null;
    }

    return accounts[0];

  } catch (error) {
    console.log("Wallet check error:", error);
    return null;
  }
};

// ================= CONNECT WALLET =================
export const connectWallet = async () => {
  try {
    if (!window.ethereum) {
      console.log("Install MetaMask");
      return null;
    }

    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    return accounts[0];

  } catch (error) {
    console.log("MetaMask connection error:", error);
    return null;
  }
};

// ================= FETCH CONTRACT =================
const fetchContract = (signerOrProvider) =>
  new ethers.Contract(ChatAppAddress, ChatAppABI, signerOrProvider);

// ================= CONNECT CONTRACT =================
export const connectingWithContract = async () => {
  try {
    const web3Modal = new Web3Modal({
      network: "localhost",
      cacheProvider: false,
      providerOptions: {}
    });
    
    const connection = await web3Modal.connect();
    
    // ethers v6 provider
    const provider = new ethers.BrowserProvider(connection);
    const signer = await provider.getSigner();
    const contract = fetchContract(signer);
    
    console.log("Contract connected:", contract);
    return contract;

  } catch (error) {
    console.log("Contract connection error:", error);
    return null;
  }
};

// ================= CONVERT TIME =================
export const converTime = (time) => {
  try {
    // Handle BigInt
    const timestamp = typeof time === 'bigint' ? Number(time) : Number(time);
    const newTime = new Date(timestamp * 1000);

    const hours = newTime.getHours().toString().padStart(2, "0");
    const minutes = newTime.getMinutes().toString().padStart(2, "0");
    const seconds = newTime.getSeconds().toString().padStart(2, "0");

    const day = newTime.getDate().toString().padStart(2, "0");
    const month = (newTime.getMonth() + 1).toString().padStart(2, "0");
    const year = newTime.getFullYear();

    return `${hours}:${minutes}:${seconds} ${day}/${month}/${year}`;

  } catch (error) {
    console.log(error);
    return "Invalid Date";
  }
};