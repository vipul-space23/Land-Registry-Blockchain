// import { ethers } from 'ethers';
// import { useState, useEffect } from 'react';
// import { toast } from 'react-toastify';

// export const useWallet = () => {
//   const [address, setAddress] = useState(null);
//   const [provider, setProvider] = useState(null);
//   const [signer, setSigner] = useState(null);
//   const [error, setError] = useState(null);
//   const [isLoading, setIsLoading] = useState(false);

//   useEffect(() => {
//     if (window.ethereum) {
//       window.ethereum.on('accountsChanged', (accounts) => {
//         if (accounts.length > 0) {
//           setAddress(accounts[0]);
//         } else {
//           setAddress(null);
//         }
//       });
//       window.ethereum.on('chainChanged', () => {
//         window.location.reload();
//       });
//     }
//   }, []);

//   const connectWallet = async () => {
//     if (typeof window.ethereum === 'undefined') {
//       setError("MetaMask is not installed. Please install it to use this feature.");
//       toast.error("MetaMask is not installed. Please install it to use this feature.");
//       return;
//     }
    
//     setIsLoading(true);
//     try {
//       const newProvider = new ethers.providers.Web3Provider(window.ethereum);
//       await newProvider.send("eth_requestAccounts", []);
//       const newSigner = newProvider.getSigner();
//       const newAddress = await newSigner.getAddress();

//       setProvider(newProvider);
//       setSigner(newSigner);
//       setAddress(newAddress);
//       setError(null);
//       toast.success("MetaMask wallet connected successfully!");
//     } catch (err) {
//       console.error("Failed to connect wallet:", err);
//       setError("Failed to connect wallet. Please try again.");
//       toast.error("Failed to connect wallet. Please try again.");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const signMessage = async (message) => {
//     if (!signer) {
//       setError("No wallet connected. Please connect your wallet first.");
//       toast.error("No wallet connected. Please connect your wallet first.");
//       return null;
//     }

//     try {
//       const signature = await signer.signMessage(message);
//       return signature;
//     } catch (err) {
//       console.error("Failed to sign message:", err);
//       setError("Failed to sign message. User denied signature.");
//       toast.error("Failed to sign message. User denied signature.");
//       return null;
//     }
//   };

//   return { address, provider, signer, connectWallet, signMessage, isLoading, error };
// };

import React, { createContext, useContext } from 'react';
import { ethers } from 'ethers';
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

// Your hook
export const useWallet = () => {
  const [address, setAddress] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        setAddress(accounts.length > 0 ? accounts[0] : null);
      });
      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    }
  }, []);

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      setError("MetaMask is not installed. Please install it.");
      toast.error("MetaMask is not installed. Please install it.");
      return;
    }

    setIsLoading(true);
    try {
      const newProvider = new ethers.providers.Web3Provider(window.ethereum);
      await newProvider.send("eth_requestAccounts", []);
      const newSigner = newProvider.getSigner();
      const newAddress = await newSigner.getAddress();

      setProvider(newProvider);
      setSigner(newSigner);
      setAddress(newAddress);
      setError(null);
      toast.success("MetaMask wallet connected!");
    } catch (err) {
      console.error("Failed to connect wallet:", err);
      setError("Failed to connect wallet.");
      toast.error("Failed to connect wallet.");
    } finally {
      setIsLoading(false);
    }
  };

  const signMessage = async (message) => {
    if (!signer) {
      setError("No wallet connected.");
      toast.error("No wallet connected.");
      return null;
    }

    try {
      return await signer.signMessage(message);
    } catch (err) {
      setError("Failed to sign message.");
      toast.error("Failed to sign message.");
      return null;
    }
  };

  return { address, provider, signer, connectWallet, signMessage, isLoading, error };
};

// 🔑 Context + Provider
const WalletContext = createContext();

export const WalletProvider = ({ children }) => {
  const wallet = useWallet();
  return (
    <WalletContext.Provider value={wallet}>
      {children}
    </WalletContext.Provider>
  );
};

// Custom hook to use context
export const useWalletContext = () => useContext(WalletContext);
