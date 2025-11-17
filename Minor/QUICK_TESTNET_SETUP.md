# Quick Testnet Setup

## Fast Track to Mumbai Testnet

### 1. Get Testnet MATIC (2 minutes)
- Go to: https://faucet.polygon.technology/
- Select Mumbai, enter wallet address
- Wait for tokens

### 2. Get RPC URL (3 minutes)
- Go to: https://dashboard.alchemy.com
- Create app → Polygon Mumbai
- Copy HTTP URL

### 3. Update .env.local

Add/update these lines:

```env
# Testnet RPC
NEXT_PUBLIC_RPC_URL=https://polygon-mumbai.g.alchemy.com/v2/YOUR_KEY
CHAIN_ID=80001
MUMBAI_RPC_URL=https://polygon-mumbai.g.alchemy.com/v2/YOUR_KEY

# Test wallet private key (TEST WALLET ONLY!)
PRIVATE_KEY=0xYourTestWalletPrivateKey

# Will be set after deployment
NEXT_PUBLIC_FACTORY_ADDRESS=0x0000000000000000000000000000000000000000
```

### 4. Deploy Contracts

```bash
npm run hardhat:deploy:mumbai
```

Copy the factory address from output!

### 5. Update Factory Address

In `.env.local`:
```env
NEXT_PUBLIC_FACTORY_ADDRESS=0xYourDeployedAddress
```

### 6. Restart Frontend

```bash
# Stop server (Ctrl+C)
npm run dev
```

### 7. Connect MetaMask

- Switch to Mumbai network (Chain ID: 80001)
- Connect wallet
- Start using the app!

## That's it! 🎉

Your app is now on Mumbai testnet. See TESTNET_DEPLOYMENT.md for detailed instructions.

