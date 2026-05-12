import React, { useState, useEffect } from "react";
import {
  checkIfWalletConnected,
  connectWallet,
} from "../Utils/apiFeature";
import { useRouter } from "next/router";

export const ChatAppContext = React.createContext();

export const ChatAppProvider = ({ children }) => {
  const router = useRouter();
  
  // ==================== WALLET STATE ====================
  const [account, setAccount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ==================== USER STATE ====================
  const [userName, setUserName] = useState("");
  const [userLists, setUserLists] = useState([]);
  const [currentUserName, setCurrentUserName] = useState("");
  const [currentUserAddress, setCurrentUserAddress] = useState("");

  // ==================== FRIEND STATE ====================
  const [friendLists, setFriendLists] = useState([]);
  const [friendMsg, setFriendMsg] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);

  // ==================== GROUP STATE ====================
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [groupMessages, setGroupMessages] = useState({});

  // ==================== CALL STATE ====================
  const [activeCall, setActiveCall] = useState(null);
  const [callHistory, setCallHistory] = useState([]);
  const [isInCall, setIsInCall] = useState(false);
  const [callParticipants, setCallParticipants] = useState([]);

  // ==================== INITIALIZATION ====================
  
  // Load all data from localStorage on initial load
  useEffect(() => {
    const loadStoredData = async () => {
      try {
        // Check if wallet is connected
        const connectedAccount = await checkIfWalletConnected();
        if (connectedAccount) {
          setAccount(connectedAccount);
          loadAccountData(connectedAccount);
        }
      } catch (error) {
        console.error("Error loading stored data:", error);
      }
    };
    
    loadStoredData();
  }, []);

  // Load groups from localStorage on init
  useEffect(() => {
    const storedGroups = JSON.parse(localStorage.getItem('chatGroups') || '[]');
    setGroups(storedGroups);
    
    const storedGroupMessages = JSON.parse(localStorage.getItem('groupMessages') || '{}');
    setGroupMessages(storedGroupMessages);
  }, []);

  // Initialize localStorage with demo data if empty
  useEffect(() => {
    initializeDemoData();
  }, []);

  // Save users to localStorage whenever they change
  useEffect(() => {
    if (userLists.length > 0) {
      localStorage.setItem('chatUsers', JSON.stringify(userLists));
    }
  }, [userLists]);

  // Save friends to localStorage whenever they change
  useEffect(() => {
    if (friendLists.length > 0) {
      localStorage.setItem('chatFriends', JSON.stringify(friendLists));
    }
  }, [friendLists]);

  // ==================== WALLET EVENT HANDLERS ====================
  
  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      const handleAccountsChanged = async (accounts) => {
        if (accounts.length > 0) {
          const newAccount = accounts[0];
          console.log("Account changed to:", newAccount);
          
          setAccount(newAccount);
          setSelectedUser(null);
          setFriendMsg([]);
          setSelectedGroup(null);
          
          // Load data for the new account
          loadAccountData(newAccount);
          
        } else {
          console.log("Wallet disconnected");
          resetAllState();
        }
      };

      window.ethereum.on("accountsChanged", handleAccountsChanged);
      
      window.ethereum.on("chainChanged", () => {
        window.location.reload();
      });
      
      return () => {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
        window.ethereum.removeListener("chainChanged", () => {});
      };
    }
  }, []);

  // ==================== HELPER FUNCTIONS ====================

  const resetAllState = () => {
    setAccount("");
    setUserName("");
    setFriendLists([]);
    setSelectedUser(null);
    setFriendMsg([]);
    setSelectedGroup(null);
    setActiveCall(null);
    setIsInCall(false);
  };

  const initializeDemoData = () => {
    // Check if we have users, if not add demo users
    const storedUsers = JSON.parse(localStorage.getItem('chatUsers') || '[]');
    
    if (storedUsers.length === 0) {
      // Add demo users
      const demoUsers = [
        { 
          accountAddress: "0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199", 
          name: "Manthan", 
          createdAt: new Date().toISOString(),
          isDemo: true 
        },
        { 
          accountAddress: "0xdD2FD4581271e230360230F9337D5c0430B10E65", 
          name: "Alice Johnson", 
          createdAt: new Date().toISOString(),
          isDemo: true 
        },
        { 
          accountAddress: "0x2546BcD3c84621e976D8185a91A922aE77ECEc30", 
          name: "Bob Smith", 
          createdAt: new Date().toISOString(),
          isDemo: true 
        },
        { 
          accountAddress: "0xbDA5747bFD65F08deb54cb465eB87D40e51B197E", 
          name: "Charlie Brown", 
          createdAt: new Date().toISOString(),
          isDemo: true 
        }
      ];
      
      localStorage.setItem('chatUsers', JSON.stringify(demoUsers));
      setUserLists(demoUsers);
      console.log("Added demo users:", demoUsers);
    } else {
      setUserLists(storedUsers);
    }
    
    // Check if we have any friends data
    const storedFriends = JSON.parse(localStorage.getItem('chatFriends') || '[]');
    if (storedFriends.length === 0 && account) {
      // Add some demo friends for the current user if account exists
      addDemoFriendsForUser(account);
    }
  };

  const loadAccountData = (accountAddress) => {
    if (!accountAddress) return;

    try {
      console.log("Loading data for account:", accountAddress);
      
      // Load all users from localStorage
      const storedUsers = JSON.parse(localStorage.getItem('chatUsers') || '[]');
      setUserLists(storedUsers);
      
      // Find current user
      const currentUser = storedUsers.find(u => 
        u.accountAddress?.toLowerCase() === accountAddress.toLowerCase()
      );
      
      setUserName(currentUser?.name || "");
      
      // Load friends for current user
      const storedFriends = JSON.parse(localStorage.getItem('chatFriends') || '[]');
      const userFriends = storedFriends.filter(f => 
        f.userAddress?.toLowerCase() === accountAddress.toLowerCase()
      );
      
      setFriendLists(userFriends);
      
      // If no friends, add demo friends
      if (userFriends.length === 0) {
        addDemoFriendsForUser(accountAddress);
        
        // Reload friends after adding
        setTimeout(() => {
          const updatedFriends = JSON.parse(localStorage.getItem('chatFriends') || '[]');
          const updatedUserFriends = updatedFriends.filter(f => 
            f.userAddress?.toLowerCase() === accountAddress.toLowerCase()
          );
          setFriendLists(updatedUserFriends);
        }, 100);
      }
      
      // Load messages for selected user if any
      if (selectedUser?.accountAddress) {
        loadMessagesForSelectedUser(accountAddress, selectedUser.accountAddress);
      }
      
    } catch (error) {
      console.error("Error loading account data:", error);
    }
  };

  const loadMessagesForSelectedUser = (userAddress, friendAddress) => {
    const messageKey = `${userAddress}_${friendAddress}`;
    const storedMessages = JSON.parse(localStorage.getItem('chatMessages') || '{}');
    const messages = storedMessages[messageKey] || [];
    setFriendMsg(messages);
  };

  const addDemoFriendsForUser = (userAddress) => {
    if (!userAddress) return;
    
    const storedUsers = JSON.parse(localStorage.getItem('chatUsers') || '[]');
    const otherUsers = storedUsers.filter(u => 
      u.accountAddress.toLowerCase() !== userAddress.toLowerCase()
    );
    
    const storedFriends = JSON.parse(localStorage.getItem('chatFriends') || '[]');
    
    // Check if user already has friends
    const userHasFriends = storedFriends.some(f => 
      f.userAddress?.toLowerCase() === userAddress.toLowerCase()
    );
    
    if (!userHasFriends && otherUsers.length > 0) {
      // Add first 2 other users as friends
      const demoFriends = otherUsers.slice(0, 2).map(user => ({
        accountAddress: user.accountAddress,
        name: user.name,
        userAddress: userAddress,
        addedAt: new Date().toISOString(),
        lastMessage: null
      }));
      
      const updatedFriends = [...storedFriends, ...demoFriends];
      localStorage.setItem('chatFriends', JSON.stringify(updatedFriends));
      
      // Also add some demo messages
      demoFriends.forEach(friend => {
        addDemoMessages(userAddress, friend.accountAddress);
      });
      
      console.log("Added demo friends for user:", userAddress, demoFriends);
    }
  };

  const addDemoMessages = (user1, user2) => {
    const messageKey1 = `${user1}_${user2}`;
    const messageKey2 = `${user2}_${user1}`;
    
    const storedMessages = JSON.parse(localStorage.getItem('chatMessages') || '{}');
    
    // Only add if no messages exist
    if (!storedMessages[messageKey1] && !storedMessages[messageKey2]) {
      const demoMessages = [
        {
          sender: user2,
          message: "Hey! How are you?",
          timestamp: Date.now() - 3600000,
          id: Date.now() - 3600000
        },
        {
          sender: user1,
          message: "I'm good, thanks! How about you?",
          timestamp: Date.now() - 3500000,
          id: Date.now() - 3500000
        },
        {
          sender: user2,
          message: "Doing great! Ready to chat?",
          timestamp: Date.now() - 3400000,
          id: Date.now() - 3400000
        }
      ];
      
      storedMessages[messageKey1] = demoMessages;
      storedMessages[messageKey2] = demoMessages.map(msg => ({
        ...msg,
        sender: msg.sender === user1 ? user2 : user1
      }));
      
      localStorage.setItem('chatMessages', JSON.stringify(storedMessages));
    }
  };

  // ==================== USER FUNCTIONS ====================

  const createAccount = async ({ name }) => {
    try {
      if (!name?.trim()) {
        setError("Name cannot be empty");
        return;
      }

      setLoading(true);
      setError("");

      // Get connected account
      const connectedAccount = await checkIfWalletConnected();
      if (!connectedAccount) {
        setError("Please connect your wallet first");
        setLoading(false);
        return;
      }

      setAccount(connectedAccount);
      
      // Create new user object
      const newUser = {
        accountAddress: connectedAccount,
        name: name.trim(),
        createdAt: new Date().toISOString(),
        lastSeen: new Date().toISOString()
      };

      // Update userLists
      setUserLists(prev => {
        const exists = prev.some(u => 
          u.accountAddress?.toLowerCase() === connectedAccount.toLowerCase()
        );
        
        const updatedUsers = exists 
          ? prev.map(u => u.accountAddress?.toLowerCase() === connectedAccount.toLowerCase() ? newUser : u)
          : [...prev, newUser];
        
        localStorage.setItem('chatUsers', JSON.stringify(updatedUsers));
        return updatedUsers;
      });

      setUserName(name.trim());
      
      // Add demo friends for this new user
      setTimeout(() => {
        addDemoFriendsForUser(connectedAccount);
        loadAccountData(connectedAccount);
      }, 500);

      alert(`✅ Account created successfully! Welcome ${name}!`);

      setTimeout(() => {
        router.push('/');
      }, 1000);

    } catch (error) {
      console.error("Create account error:", error);
      setError("Error creating account: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const readUser = async (userAddress) => {
    try {
      if (!userAddress) return;

      const user = userLists.find(u => u.accountAddress?.toLowerCase() === userAddress.toLowerCase());
      setCurrentUserName(user?.name || "Unknown User");
      setCurrentUserAddress(userAddress);
      
    } catch (error) {
      console.error("Read user error:", error);
      setCurrentUserName("");
      setCurrentUserAddress(userAddress);
    }
  };

  // ==================== FRIEND FUNCTIONS ====================

  const addFriend = async ({ name, accountAddress }) => {
    try {
      if (!name || !accountAddress) {
        setError("Please provide friend's name and address");
        return;
      }

      setLoading(true);
      setError("");

      // Check if trying to add self
      if (accountAddress.toLowerCase() === account?.toLowerCase()) {
        setError("You cannot add yourself as a friend");
        setLoading(false);
        return;
      }

      // Check if friend exists in userLists
      const friendExists = userLists.some(u => 
        u.accountAddress?.toLowerCase() === accountAddress.toLowerCase()
      );
      
      if (!friendExists) {
        setError("This user is not registered. Please ask them to create an account first.");
        setLoading(false);
        return;
      }

      // Check if already friends
      const alreadyFriend = friendLists.some(f => 
        f.accountAddress?.toLowerCase() === accountAddress.toLowerCase()
      );
      
      if (alreadyFriend) {
        setError("Already friends with this user");
        setLoading(false);
        return;
      }

      // Get friend's name from userLists if not provided
      const friendUser = userLists.find(u => 
        u.accountAddress.toLowerCase() === accountAddress.toLowerCase()
      );
      
      const friendName = name || friendUser?.name || "Unknown";

      // Create new friend object
      const newFriend = {
        accountAddress: accountAddress,
        name: friendName,
        userAddress: account,
        addedAt: new Date().toISOString(),
        lastMessage: null
      };

      // Update friendLists
      setFriendLists(prev => {
        const updated = [...prev, newFriend];
        localStorage.setItem('chatFriends', JSON.stringify(updated));
        return updated;
      });

      alert(`✅ Friend ${friendName} added successfully!`);

    } catch (error) {
      console.error("Add friend error:", error);
      setError("Error adding friend: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const selectUser = (user) => {
    setSelectedUser(user);
    setSelectedGroup(null); // Deselect any selected group
    if (user?.accountAddress) {
      readMessage(user.accountAddress);
    }
  };

  const readMessage = async (friendAddress) => {
    try {
      if (!friendAddress || !account) return;

      const messageKey = `${account}_${friendAddress}`;
      const storedMessages = JSON.parse(localStorage.getItem('chatMessages') || '{}');
      const messages = storedMessages[messageKey] || [];
      
      setFriendMsg(messages);
      
    } catch (error) {
      console.error("Read message error:", error);
      setFriendMsg([]);
    }
  };

  const sendMessage = async ({ msg, address }) => {
    try {
      if (!msg || !address) {
        setError("Message and address are required");
        return;
      }

      setLoading(true);

      // Create message object for CURRENT user (sender)
      const newMessage = {
        sender: account,
        message: msg,
        timestamp: Date.now(),
        id: Date.now() + Math.random().toString(36)
      };

      // Update current chat messages for sender
      setFriendMsg(prev => [...prev, newMessage]);

      // Save to localStorage
      const messageKey = `${account}_${address}`;
      const storedMessages = JSON.parse(localStorage.getItem('chatMessages') || '{}');
      
      if (!storedMessages[messageKey]) {
        storedMessages[messageKey] = [];
      }
      storedMessages[messageKey].push(newMessage);
      
      // Create message for RECEIVER (friend)
      const receiverMessage = {
        sender: account,
        message: msg,
        timestamp: Date.now(),
        id: Date.now() + Math.random().toString(36) + '_rec'
      };
      
      // Save under receiver's key
      const reverseKey = `${address}_${account}`;
      if (!storedMessages[reverseKey]) {
        storedMessages[reverseKey] = [];
      }
      storedMessages[reverseKey].push(receiverMessage);
      
      localStorage.setItem('chatMessages', JSON.stringify(storedMessages));

      // Simulate receiving a reply after 2 seconds (for testing)
      simulateReply(address);

      setLoading(false);

    } catch (error) {
      console.error("Send message error:", error);
      setLoading(false);
    }
  };

  const simulateReply = (friendAddress) => {
    setTimeout(() => {
      const replyMessage = {
        sender: friendAddress,
        message: "Thanks for your message! (Auto-reply)",
        timestamp: Date.now(),
        id: Date.now() + Math.random().toString(36)
      };
      
      setFriendMsg(prev => [...prev, replyMessage]);
      
      // Save to localStorage
      const messageKey = `${account}_${friendAddress}`;
      const storedMessages = JSON.parse(localStorage.getItem('chatMessages') || '{}');
      
      if (!storedMessages[messageKey]) {
        storedMessages[messageKey] = [];
      }
      storedMessages[messageKey].push(replyMessage);
      
      localStorage.setItem('chatMessages', JSON.stringify(storedMessages));
    }, 2000);
  };

  // ==================== GROUP FUNCTIONS ====================

  const createGroup = async ({ name, description, members }) => {
    try {
      if (!name || !members || members.length === 0) {
        setError("Group name and members are required");
        return;
      }

      setLoading(true);

      const newGroup = {
        id: Date.now().toString(),
        name: name,
        description: description || "",
        createdBy: account,
        createdAt: new Date().toISOString(),
        members: [account, ...members],
        admins: [account],
        avatar: null,
        lastMessage: null,
        lastActivity: new Date().toISOString()
      };

      // Save to localStorage
      const storedGroups = JSON.parse(localStorage.getItem('chatGroups') || '[]');
      storedGroups.push(newGroup);
      localStorage.setItem('chatGroups', JSON.stringify(storedGroups));

      setGroups(prev => [...prev, newGroup]);
      
      // Initialize group messages
      const updatedGroupMessages = { ...groupMessages };
      updatedGroupMessages[newGroup.id] = [];
      setGroupMessages(updatedGroupMessages);
      localStorage.setItem('groupMessages', JSON.stringify(updatedGroupMessages));

      alert(`✅ Group "${name}" created successfully!`);
      
    } catch (error) {
      console.error("Create group error:", error);
      setError("Error creating group: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const sendGroupMessage = async ({ groupId, msg, messageType = 'text', fileData = null }) => {
    try {
      if (!msg && !fileData) {
        setError("Message cannot be empty");
        return;
      }

      setLoading(true);

      const newMessage = {
        id: Date.now() + Math.random().toString(36),
        sender: account,
        senderName: userName,
        message: msg,
        messageType: messageType,
        fileData: fileData,
        timestamp: Date.now(),
        readBy: [account],
        reactions: {}
      };

      // Update group messages
      const updatedGroupMessages = { ...groupMessages };
      if (!updatedGroupMessages[groupId]) {
        updatedGroupMessages[groupId] = [];
      }
      updatedGroupMessages[groupId].push(newMessage);
      setGroupMessages(updatedGroupMessages);
      localStorage.setItem('groupMessages', JSON.stringify(updatedGroupMessages));

      // Update last message in group
      const updatedGroups = groups.map(group => {
        if (group.id === groupId) {
          return {
            ...group,
            lastMessage: { ...newMessage, message: msg },
            lastActivity: new Date().toISOString()
          };
        }
        return group;
      });
      setGroups(updatedGroups);
      localStorage.setItem('chatGroups', JSON.stringify(updatedGroups));

      setLoading(false);

    } catch (error) {
      console.error("Send group message error:", error);
      setLoading(false);
    }
  };

  const addGroupMembers = async ({ groupId, members }) => {
    try {
      const updatedGroups = groups.map(group => {
        if (group.id === groupId) {
          const newMembers = [...new Set([...group.members, ...members])];
          return { ...group, members: newMembers };
        }
        return group;
      });
      
      setGroups(updatedGroups);
      localStorage.setItem('chatGroups', JSON.stringify(updatedGroups));
      
      // Send system message about new members
      const systemMessage = {
        id: Date.now() + Math.random().toString(36),
        sender: 'system',
        message: `${members.length} new member(s) added to the group`,
        timestamp: Date.now(),
        system: true
      };
      
      const updatedGroupMessages = { ...groupMessages };
      if (!updatedGroupMessages[groupId]) {
        updatedGroupMessages[groupId] = [];
      }
      updatedGroupMessages[groupId].push(systemMessage);
      setGroupMessages(updatedGroupMessages);
      localStorage.setItem('groupMessages', JSON.stringify(updatedGroupMessages));
      
    } catch (error) {
      console.error("Add group members error:", error);
    }
  };

  const removeGroupMember = async ({ groupId, memberAddress }) => {
    try {
      const updatedGroups = groups.map(group => {
        if (group.id === groupId) {
          return {
            ...group,
            members: group.members.filter(m => m !== memberAddress),
            admins: group.admins.filter(a => a !== memberAddress)
          };
        }
        return group;
      });
      
      setGroups(updatedGroups);
      localStorage.setItem('chatGroups', JSON.stringify(updatedGroups));
      
    } catch (error) {
      console.error("Remove group member error:", error);
    }
  };

  const leaveGroup = async (groupId) => {
    try {
      const updatedGroups = groups.filter(group => group.id !== groupId);
      setGroups(updatedGroups);
      localStorage.setItem('chatGroups', JSON.stringify(updatedGroups));
      
      if (selectedGroup?.id === groupId) {
        setSelectedGroup(null);
      }
      
    } catch (error) {
      console.error("Leave group error:", error);
    }
  };

  const selectGroup = (group) => {
    setSelectedGroup(group);
    setSelectedUser(null); // Deselect any selected user
  };

  // ==================== CALL FUNCTIONS ====================

  const startCall = async ({ participants, callType = 'audio' }) => {
    try {
      const newCall = {
        id: Date.now().toString(),
        initiatedBy: account,
        initiatedByName: userName,
        participants: participants,
        callType: callType,
        startTime: Date.now(),
        endTime: null,
        status: 'connecting',
        duration: 0
      };

      setActiveCall(newCall);
      setIsInCall(true);
      setCallParticipants(participants);

      // Simulate call connection
      setTimeout(() => {
        setActiveCall(prev => ({ ...prev, status: 'connected' }));
      }, 2000);

    } catch (error) {
      console.error("Start call error:", error);
    }
  };

  const endCall = async () => {
    if (activeCall) {
      const endedCall = {
        ...activeCall,
        endTime: Date.now(),
        status: 'ended',
        duration: Math.floor((Date.now() - activeCall.startTime) / 1000)
      };
      
      setCallHistory(prev => [endedCall, ...prev]);
      localStorage.setItem('callHistory', JSON.stringify([endedCall, ...callHistory]));
    }
    
    setActiveCall(null);
    setIsInCall(false);
    setCallParticipants([]);
  };

  const acceptCall = async (callId) => {
    setActiveCall(prev => ({ ...prev, status: 'connected' }));
  };

  const rejectCall = async (callId) => {
    setActiveCall(null);
    setIsInCall(false);
  };

  // ==================== UTILITY FUNCTIONS ====================

  const connectWallet = async () => {
    try {
      setLoading(true);
      const connectedAccount = await connectWallet();
      if (connectedAccount) {
        setAccount(connectedAccount);
        loadAccountData(connectedAccount);
      }
    } catch (error) {
      console.error("Connect wallet error:", error);
      setError("Failed to connect wallet");
    } finally {
      setLoading(false);
    }
  };

  const addDemoFriends = () => {
    if (account) {
      addDemoFriendsForUser(account);
      loadAccountData(account);
      alert("✅ Demo friends added!");
    } else {
      alert("Please connect wallet first");
    }
  };

  const clearAllData = () => {
    localStorage.removeItem('chatUsers');
    localStorage.removeItem('chatFriends');
    localStorage.removeItem('chatMessages');
    localStorage.removeItem('chatGroups');
    localStorage.removeItem('groupMessages');
    localStorage.removeItem('callHistory');
    
    setUserLists([]);
    setFriendLists([]);
    setFriendMsg([]);
    setSelectedUser(null);
    setGroups([]);
    setSelectedGroup(null);
    setGroupMessages({});
    setCallHistory([]);
    
    alert("✅ All data cleared! Refresh the page to reload demo data.");
  };

  const fetchData = () => {
    // Placeholder function
  };

  // ==================== CONTEXT PROVIDER ====================

  return (
    <ChatAppContext.Provider
      value={{
        // User & Wallet
        account,
        userName,
        loading,
        error,
        setError,
        connectWallet,
        
        // User Management
        createAccount,
        readUser,
        currentUserName,
        currentUserAddress,
        userLists,
        
        // Friend Management
        friendLists,
        selectedUser,
        selectUser,
        addFriend,
        readMessage,
        sendMessage,
        friendMsg,
        
        // Group Management
        groups,
        selectedGroup,
        setSelectedGroup: selectGroup,
        groupMessages,
        createGroup,
        sendGroupMessage,
        addGroupMembers,
        removeGroupMember,
        leaveGroup,
        
        // Call Management
        activeCall,
        setActiveCall,
        isInCall,
        setIsInCall,
        callParticipants,
        setCallParticipants,
        startCall,
        endCall,
        acceptCall,
        rejectCall,
        callHistory,
        
        // Utility Functions
        addDemoFriends,
        clearAllData,
        fetchData,
      }}
    >
      {children}
    </ChatAppContext.Provider>
  );
};