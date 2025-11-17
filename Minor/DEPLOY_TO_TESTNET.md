# Deploy Contracts to Mumbai Testnet - Quick Guide

## ✅ Current Status

- ✅ Wagmi is configured for Polygon Mumbai testnet
- ✅ Deployment script will auto-update .env.local
- ⚠️  Need to add MUMBAI_RPC_URL and PRIVATE_KEY to .env.local

## Step 1: Get Mumbai RPC URL

1. Go to: **https://dashboard.alchemy.com**
2. Sign up/login (free)
3. Click **"Create App"**
4. Select:
   - **Chain:** Polygon
   - **Network:** Polygon Mumbai
5. Click **"View Key"** → Copy **HTTP URL**

Example: `https://polygon-mumbai.g.alchemy.com/v2/YOUR_KEY`

## Step 2: Get Test Wallet Private Key

⚠️ **IMPORTANT: Use a TEST wallet, NOT your main wallet!**

1. Create a new account in MetaMask (or use existing test account)
2. Export private key:
   - MetaMask → Account menu → Account details
   - Show private key → Enter password → Copy
3. Fund with testnet MATIC:
   - Go to: https://faucet.polygon.technology/
   - Select Mumbai → Enter address → Request tokens

## Step 3: Add to .env.local

Add these lines to your `.env.local`:

```env
# Mumbai Testnet RPC
MUMBAI_RPC_URL=https://polygon-mumbai.g.alchemy.com/v2/YOUR_KEY
NEXT_PUBLIC_RPC_URL=https://polygon-mumbai.g.alchemy.com/v2/YOUR_KEY
CHAIN_ID=80001

# Test wallet private key (TEST WALLET ONLY!)
PRIVATE_KEY=0xYourTestWalletPrivateKey
```

## Step 4: Deploy Contracts

```bash
npm run hardhat:deploy:mumbai
```

The script will:
- ✅ Deploy HackathonFactory to Mumbai
- ✅ Export ABIs automatically
- ✅ Update `src/config/contracts.ts`
- ✅ **Auto-update `.env.local` with factory address**

## Step 5: Verify Deployment

After deployment, check:
1. `.env.local` should have `NEXT_PUBLIC_FACTORY_ADDRESS` set
2. `src/config/contracts.ts` should have the factory address
3. View on Polygonscan: https://mumbai.polygonscan.com/address/YOUR_FACTORY_ADDRESS

## Step 6: Restart Frontend

```bash
# Stop server (Ctrl+C)
npm run dev
```

## That's It! 🎉

Your contracts are now on Mumbai testnet and the app is configured to use them!

