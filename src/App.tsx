"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import Web3 from "web3";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Wallet, 
  PlugZap, 
  Send, 
  Copy, 
  RefreshCw, 
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Info
} from "lucide-react";

// ---- Explorer Mapping ----
const EXPLORERS = {
  1: "https://etherscan.io/tx/",
  5: "https://goerli.etherscan.io/tx/",
  11155111: "https://sepolia.etherscan.io/tx/",
  10: "https://optimistic.etherscan.io/tx/",
  8453: "https://basescan.org/tx/",
  42161: "https://arbiscan.io/tx/",
  137: "https://polygonscan.com/tx/",
  56: "https://bscscan.com/tx/",
};

const CHAIN_NAMES = {
  1: "Ethereum Mainnet",
  5: "Goerli Testnet",
  11155111: "Sepolia Testnet",
  10: "Optimism",
  8453: "Base",
  42161: "Arbitrum One",
  137: "Polygon",
  56: "BNB Chain",
};

function formatEth(valueWei, web3) {
  try {
    const eth = web3 ? web3.utils.fromWei(valueWei, "ether") : "0";
    return parseFloat(eth).toFixed(6);
  } catch {
    return "0";
  }
}

function short(addr) {
  return addr ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : "";
}

const SoftButton = ({ children, onClick, variant = "primary", disabled = false, className = "", ...props }) => {
  const variants = {
    primary: "bg-blue-500 hover:bg-blue-600 text-white",
    secondary: "bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200",
    success: "bg-green-500 hover:bg-green-600 text-white"
  };

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      className={`rounded-lg px-4 py-2 font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      <div className="flex items-center justify-center gap-2">
        {children}
      </div>
    </motion.button>
  );
};

const SoftCard = ({ children, className = "" }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`rounded-xl bg-white border border-gray-200 shadow-sm ${className}`}
    >
      {children}
    </motion.div>
  );
};

const Toast = ({ message, type = "info", onClose }) => {
  const config = {
    success: {
      icon: <CheckCircle className="h-5 w-5 text-green-600" />,
      bg: "bg-green-50 border-green-200",
      text: "text-green-800"
    },
    error: {
      icon: <AlertCircle className="h-5 w-5 text-red-600" />,
      bg: "bg-red-50 border-red-200", 
      text: "text-red-800"
    },
    info: {
      icon: <Info className="h-5 w-5 text-blue-600" />,
      bg: "bg-blue-50 border-blue-200",
      text: "text-blue-800"
    }
  };

  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 50, opacity: 0 }}
      className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg border px-4 py-3 shadow-lg ${config[type].bg}`}
    >
      <div className="flex items-center gap-3">
        {config[type].icon}
        <span className={`font-medium ${config[type].text}`}>{message}</span>
      </div>
    </motion.div>
  );
};

export default function Web3Wallet() {
  const [hasProvider, setHasProvider] = useState(false);
  const [web3, setWeb3] = useState(null);
  const [account, setAccount] = useState("");
  const [chainId, setChainId] = useState(null);
  const [balanceEth, setBalanceEth] = useState("0");
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("");
  const [toasts, setToasts] = useState([]);
  const [txs, setTxs] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const pollRef = useRef(null);

  const addToast = (message, type = "info") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  // Detect provider on mount
  useEffect(() => {
    const { ethereum } = window;
    if (ethereum) {
      setHasProvider(true);
      const w3 = new Web3(ethereum);
      setWeb3(w3);

      ethereum.on?.("accountsChanged", (accs) => {
        const a = accs?.[0] ?? "";
        setAccount(a);
        if (a) refreshBalance(w3, a);
      });

      ethereum.on?.("chainChanged", (cid) => {
        const hex = typeof cid === "string" ? cid : Web3.utils.numberToHex(cid);
        const dec = parseInt(hex, 16);
        setChainId(dec);
        if (account) refreshBalance(w3, account);
      });
    } else {
      setHasProvider(false);
    }

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  // Start a lightweight balance poller when connected
  useEffect(() => {
    if (!web3 || !account) return;
    const poll = async () => await refreshBalance(web3, account);
    poll();
    pollRef.current && clearInterval(pollRef.current);
    pollRef.current = setInterval(poll, 15000); // 15s
    return () => pollRef.current && clearInterval(pollRef.current);
  }, [web3, account]);

  const explorerBase = useMemo(
    () => (chainId && EXPLORERS[chainId]) || null,
    [chainId]
  );

  async function connect() {
    try {
      if (!hasProvider) {
        return addToast("No Ethereum provider found. Please install MetaMask.", "error");
      }
      await window.ethereum.request({ method: "eth_requestAccounts" });
      const w3 = web3 ?? new Web3(window.ethereum);
      setWeb3(w3);
      const accs = await w3.eth.getAccounts();
      const acc = accs?.[0] ?? "";
      setAccount(acc);
      const cidHex = await window.ethereum.request({ method: "eth_chainId" });
      setChainId(parseInt(cidHex, 16));
      await refreshBalance(w3, acc);
      addToast("Wallet connected successfully!", "success");
    } catch (err) {
      addToast(err?.message || "Failed to connect wallet", "error");
    }
  }

  async function refreshBalance(w3, acc) {
    try {
      if (!w3 || !acc) return;
      setIsRefreshing(true);
      const bal = await w3.eth.getBalance(acc);
      setBalanceEth(formatEth(bal, w3));
    } catch {
      addToast("Failed to refresh balance", "error");
    } finally {
      setIsRefreshing(false);
    }
  }

  async function sendEth(e) {
    e?.preventDefault?.();
    if (!web3) return setStatus("Web3 not initialized");
    if (!account) return setStatus("Connect your wallet first");
    if (!recipient) return setStatus("Enter a recipient address");
    if (!amount || Number(amount) <= 0)
      return setStatus("Enter a valid amount");

    try {
      setStatus("Sending… check your wallet");
      const valueWei = web3.utils.toWei(amount, "ether");
      await web3.eth
        .sendTransaction({ from: account, to: recipient, value: valueWei })
        .on("transactionHash", (hash) => {
          setTxs((prev) => [{ hash, when: new Date().toISOString() }, ...prev]);
          addToast("Transaction submitted successfully!", "success");
        })
        .on("receipt", () => {
          addToast("Transaction confirmed!", "success");
        });

      setRecipient("");
      setAmount("");
      await refreshBalance(web3, account);
      setStatus("");
    } catch (err) {
      setStatus(err?.message || "Transaction failed or rejected");
      addToast("Transaction failed", "error");
    }
  }

  const connected = Boolean(account);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-4xl p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-blue-100 p-3">
                <Wallet className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Web3 Wallet
                </h1>
                <p className="text-gray-600">
                  Simple and secure ETH transactions
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-2">
                <div className="h-2 w-2 rounded-full bg-green-500" />
                <span className="text-sm font-medium text-gray-700">
                  {chainId
                    ? CHAIN_NAMES[chainId] || `Chain ${chainId}`
                    : "No network"}
                </span>
              </div>
              
              <SoftButton onClick={connect}>
                <PlugZap className="h-4 w-4" />
                {connected ? "Reconnect" : "Connect Wallet"}
              </SoftButton>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Account & Balance */}
            <div className="space-y-6">
              <SoftCard className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Account</h3>
                  <Wallet className="h-5 w-5 text-gray-400" />
                </div>
                <div className="space-y-3">
                  <div className="rounded-lg bg-gray-50 p-3 font-mono text-sm text-gray-700">
                    {connected ? short(account) : "Not connected"}
                  </div>
                  {connected && (
                    <SoftButton
                      variant="secondary"
                      onClick={() => navigator.clipboard.writeText(account)}
                      className="w-full"
                    >
                      <Copy className="h-4 w-4" />
                      Copy Address
                    </SoftButton>
                  )}
                </div>
              </SoftCard>

              <SoftCard className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Balance</h3>
                  <RefreshCw className="h-5 w-5 text-gray-400" />
                </div>
                <div className="space-y-3">
                  <div className="text-2xl font-bold text-gray-900">
                    {connected ? `${balanceEth} ETH` : "—"}
                  </div>
                  {connected && (
                    <SoftButton
                      variant="secondary"
                      onClick={() => web3 && account && refreshBalance(web3, account)}
                      disabled={isRefreshing}
                      className="w-full"
                    >
                      <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                      {isRefreshing ? 'Refreshing...' : 'Refresh Balance'}
                    </SoftButton>
                  )}
                </div>
              </SoftCard>
            </div>

            {/* Send ETH */}
            <div className="lg:col-span-2">
              <SoftCard className="p-6 h-full">
                <div className="flex items-center gap-3 mb-6">
                  <Send className="h-6 w-6 text-blue-600" />
                  <h3 className="text-xl font-semibold text-gray-900">Send ETH</h3>
                </div>
                
                <form onSubmit={sendEth} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Recipient Address
                      </label>
                      <input
                        type="text"
                        placeholder="0x742d35cc6634c0532925a3b8d6a6ca4fa"
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Amount (ETH)
                      </label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        placeholder="0.01"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  
                  <SoftButton
                    type="submit"
                    disabled={!connected}
                    className="w-full py-3 text-lg"
                  >
                    <Send className="h-5 w-5" />
                    {connected ? "Send Transaction" : "Connect Wallet to Send"}
                  </SoftButton>
                  
                  {status && (
                    <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-3 text-sm text-yellow-800">
                      {status}
                    </div>
                  )}
                </form>
              </SoftCard>
            </div>

            {/* Receive Section */}
            <div className="lg:col-span-2">
              <SoftCard className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Receive ETH</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Share your address to receive ETH. Balance updates automatically.
                </p>
                <div className="space-y-3">
                  <div className="rounded-lg bg-gray-50 p-3 font-mono text-sm text-gray-700 break-all">
                    {connected ? account : "Connect wallet to view address"}
                  </div>
                  {connected && (
                    <SoftButton
                      variant="success"
                      onClick={() => navigator.clipboard.writeText(account)}
                      className="w-full"
                    >
                      <Copy className="h-4 w-4" />
                      Copy Full Address
                    </SoftButton>
                  )}
                </div>
              </SoftCard>
            </div>

            {/* Transactions */}
            {!!txs.length && (
              <div className="lg:col-span-1">
                <SoftCard className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Transactions</h3>
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {txs.map((t, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3"
                      >
                        <div className="flex-1">
                          <div className="text-sm font-mono text-gray-900">
                            {short(t.hash)}
                          </div>
                          <div className="text-xs text-gray-500">
                            {new Date(t.when).toLocaleString()}
                          </div>
                        </div>
                        {explorerBase ? (
                          <a
                            href={`${explorerBase}${t.hash}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800"
                          >
                            <ExternalLink className="h-3 w-3" />
                            View
                          </a>
                        ) : (
                          <span className="text-xs text-gray-400">
                            No explorer
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </SoftCard>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Toast System */}
      <AnimatePresence>
        {toasts.map((toast, index) => (
          <div
            key={toast.id}
            style={{ bottom: `${6 + index * 80}px` }}
            className="fixed left-1/2 -translate-x-1/2 z-50"
          >
            <Toast
              message={toast.message}
              type={toast.type}
              onClose={() => removeToast(toast.id)}
            />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}