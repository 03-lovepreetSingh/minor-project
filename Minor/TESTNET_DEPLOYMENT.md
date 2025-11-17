# Testnet Deployment Guide

This guide will help you deploy and use the hackathon platform on Polygon Mumbai testnet.

## Prerequisites

1. **MetaMask** installed in your browser
2. **Testnet MATIC** tokens (free from faucets)
3. **Alchemy/Infura account** for RPC endpoint
4. **Private key** of a test wallet (NEVER use your main wallet!)

## Step 1: Get Testnet MATIC Tokens

You need MATIC tokens to pay for gas on Mumbai testnet.

### Polygon Mumbai Faucet:
1. Go to: https://faucet.polygon.technology/
2. Select **"Mumbai"** network
3. Enter your wallet address
4. Request testnet MATIC tokens
5. Wait a few minutes for tokens to arrive

**Alternative Faucets:**
- https://mumbaifaucet.com/
- https://app.quicknode.com/faucet/polygon

## Step 2: Get RPC Endpoint

### Option A: Alchemy (Recommended)
1. Go to: https://dashboard.alchemy.com
2. Sign up/login
3. Click **"Create App"**
4. Fill in:
   - **Name:** "Hackathon Platform"
   - **Chain:** Polygon
   - **Network:** Polygon Mumbai
5. Click **"View Key"** on your app
6. Copy the **HTTP URL** (looks like `https://polygon-mumbai.g.alchemy.com/v2/YOUR_KEY`)

### Option B: Infura
1. Go to: https://app.infura.io
2. Create a new project
3. Select **Polygon Mumbai**
4. Copy the endpoint URL

## Step 3: Update Environment Variables

Update your `.env.local` file:

```env
# Testnet Configuration
NEXT_PUBLIC_RPC_URL=https://polygon-mumbai.g.alchemy.com/v2/YOUR_KEY
CHAIN_ID=80001

# Pinata (already set)
PINATA_JWT=your_pinata_jwt_token_here

# Contract address (will be set after deployment)
NEXT_PUBLIC_FACTORY_ADDRESS=0x0000000000000000000000000000000000000000

# Private key for deployment (TEST WALLET ONLY!)
PRIVATE_KEY=0xYourTestWalletPrivateKey

# Mumbai RPC (for Hardhat deployment)
MUMBAI_RPC_URL=https://polygon-mumbai.g.alchemy.com/v2/YOUR_KEY

# Optional: For contract verification
ETHERSCAN_API_KEY=your_polygonscan_api_key
```

**⚠️ WARNING:** 
- Only use a **test wallet** private key
- Never use your main wallet's private key
- This wallet should only have testnet tokens

## Step 4: Create Test Wallet (If Needed)

If you don't have a test wallet:

1. **Create new account in MetaMask:**
   - MetaMask → Account menu → Create Account
   - Name it "Test Wallet" or similar
   - **Export private key:**
     - Click account menu → Account details
     - Click "Show private key"
     - Enter password
     - Copy private key

2. **Fund with testnet MATIC:**
   - Use faucet from Step 1
   - Send testnet MATIC to this address

3. **Add private key to `.env.local`:**
   - `PRIVATE_KEY=0xYourPrivateKeyHere`

## Step 5: Deploy Contracts to Mumbai

```bash
# Deploy to Mumbai testnet
npm run hardhat:deploy:mumbai
```

This will:
- Deploy HackathonFactory contract
- Show the deployed address
- Update `src/config/contracts.ts` automatically

**Copy the factory address** from the output!

## Step 6: Update Frontend Configuration

After deployment, update `.env.local`:

```env
NEXT_PUBLIC_FACTORY_ADDRESS=0xYourDeployedFactoryAddress
```

The deployment script should also update `src/config/contracts.ts` automatically.

## Step 7: Configure MetaMask for Mumbai

1. **Add Mumbai network to MetaMask:**
   - Network Name: `Mumbai`
   - RPC URL: `https://polygon-mumbai.g.alchemy.com/v2/YOUR_KEY` (or use public RPC)
   - Chain ID: `80001`
   - Currency Symbol: `MATIC`
   - Block Explorer: `https://mumbai.polygonscan.com`

2. **Switch to Mumbai network** in MetaMask

3. **Import test wallet** (if using separate test wallet)

## Step 8: Restart Frontend

```bash
# Stop current server (Ctrl+C)
# Restart with new configuration
npm run dev
```

## Step 9: Test the Application

1. Open http://localhost:3000
2. Connect MetaMask (should connect to Mumbai)
3. Create a hackathon
4. Register and submit projects
5. All transactions will be on Mumbai testnet!

## Verify on Polygonscan

Check your deployed contracts:
- Go to: https://mumbai.polygonscan.com
- Search for your factory address
- View transactions and contract interactions

## Optional: Verify Contracts

To verify contracts on Polygonscan:

1. Get Polygonscan API key: https://polygonscan.com/myapikey
2. Add to `.env.local`: `ETHERSCAN_API_KEY=your_key`
3. Run verification:
```bash
npx hardhat verify --network mumbai <CONTRACT_ADDRESS> <CONSTRUCTOR_ARGS>
```

## Troubleshooting

### "Insufficient funds"
- Get more testnet MATIC from faucet
- Wait a few minutes for tokens to arrive

### "Network not found"
- Ensure MetaMask is on Mumbai network
- Check RPC URL is correct

### "Contract not found"
- Verify factory address in `.env.local`
- Check you're on Mumbai network
- Restart Next.js server

### "Transaction failed"
- Check you have enough MATIC for gas
- Verify network is Mumbai (Chain ID: 80001)
- Check contract address is correct

## Switching Back to Localhost

To switch back to localhost development:

1. Update `src/app/providers.tsx`:
   - Change `chains: [polygonMumbai]` to `chains: [localhostChain]`
   - Uncomment localhostChain definition

2. Update `.env.local`:
   - `NEXT_PUBLIC_RPC_URL=http://127.0.0.1:8545`
   - `CHAIN_ID=1337`

3. Restart server

## Summary

✅ Get testnet MATIC from faucet
✅ Get RPC endpoint from Alchemy/Infura
✅ Update `.env.local` with testnet config
✅ Deploy contracts: `npm run hardhat:deploy:mumbai`
✅ Update factory address
✅ Configure MetaMask for Mumbai
✅ Restart frontend
✅ Test on testnet!

Your application is now running on Polygon Mumbai testnet! 🚀

