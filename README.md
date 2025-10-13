# Web3 Wallet Integration

A modern, user-friendly Web3 wallet interface built with React, TypeScript, and Web3.js. This application enables seamless Ethereum blockchain interactions with support for multiple networks.

## ✨ Features

- 🔌 **Wallet Connection** - Connect with MetaMask and other Web3 providers
- 💰 **Balance Display** - Real-time ETH balance tracking with auto-refresh
- 📤 **Send Transactions** - Send ETH to any address with transaction confirmation
- 📥 **Receive Funds** - Easy address sharing for receiving payments
- 🌐 **Multi-Network Support** - Works with Ethereum Mainnet, Sepolia, Goerli, Optimism, Base, Arbitrum, Polygon, and BNB Chain
- 🔗 **Block Explorer Integration** - Direct links to view transactions on block explorers
- 🎨 **Modern UI/UX** - Clean, responsive design with smooth animations
- 🔔 **Toast Notifications** - User-friendly success and error messages
- 📊 **Transaction History** - Track recent transactions with explorer links

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or pnpm
- MetaMask or another Web3 wallet browser extension

### Installation

1. Clone the repository:
```bash
git clone https://github.com/spence709/basic-web3-wallet-integraiton.git
cd basic-web3-wallet-integraiton
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to the local development URL (typically `http://localhost:5173`)

## 🛠️ Tech Stack

- **React 18** - Modern React with hooks
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Web3.js** - Ethereum JavaScript API
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Smooth animations
- **Lucide React** - Beautiful icon set

## 📦 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🌐 Supported Networks

- Ethereum Mainnet (Chain ID: 1)
- Goerli Testnet (Chain ID: 5)
- Sepolia Testnet (Chain ID: 11155111)
- Optimism (Chain ID: 10)
- Base (Chain ID: 8453)
- Arbitrum One (Chain ID: 42161)
- Polygon (Chain ID: 137)
- BNB Chain (Chain ID: 56)

## 🔐 Security

- Never share your private keys or seed phrases
- Always verify transaction details before confirming
- This is a demonstration project - use with caution for real funds
- Recommended for testnet usage for learning purposes

## 📖 Usage

1. **Connect Wallet**: Click the "Connect Wallet" button and approve the connection in MetaMask
2. **View Balance**: Your ETH balance will be displayed automatically
3. **Send ETH**: Enter recipient address and amount, then click "Send Transaction"
4. **Track Transactions**: View recent transactions with links to block explorers
5. **Copy Address**: Use the copy button to share your wallet address for receiving funds

## 🎯 Project Structure

```
basic-web3-wallet-integraiton/
├── src/
│   ├── App.tsx          # Main wallet component
│   ├── main.tsx         # Application entry point
│   └── index.css        # Global styles
├── public/              # Static assets
├── index.html           # HTML template
└── package.json         # Dependencies and scripts
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- [Web3.js](https://web3js.org/) - Ethereum JavaScript API
- [MetaMask](https://metamask.io/) - Browser wallet extension
- [Vite](https://vitejs.dev/) - Next generation frontend tooling
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework

## 📧 Contact

For questions or support, please open an issue in the repository.

---

**Note**: This is a demonstration project for educational purposes. Always exercise caution when handling real cryptocurrency.
