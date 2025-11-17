# Environment Variables Setup Guide

This guide explains where to get each environment variable needed for the hackathon platform.

## Quick Setup Checklist

- [ ] **PINATA_JWT** - Required for IPFS file uploads
- [ ] **NEXT_PUBLIC_RPC_URL** - Required for blockchain connection
- [ ] **NEXT_PUBLIC_FACTORY_ADDRESS** - Required after contract deployment
- [ ] **NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID** - Optional (for WalletConnect)
- [ ] **ETHERSCAN_API_KEY** - Optional (for contract verification)
- [ ] **PRIVATE_KEY** - Optional (for testnet deployment only)

---

## 1. PINATA_JWT (REQUIRED) 🔴

**What it is:** JSON Web Token for uploading files to IPFS via Pinata

**Where to get it:**
1. Go to [https://pinata.cloud](https://pinata.cloud)
2. Sign up for a free account (or log in)
3. Navigate to **Developers** → **API Keys**
4. Click **"New Key"** button
5. Fill in:
   - **Key Name:** "Hackathon Platform" (or any name)
   - **Permissions:** Enable:
     - ✅ `pinFileToIPFS`
     - ✅ `pinJSONToIPFS`
6. Click **"Create"**
7. **Copy the JWT token** (it starts with `eyJ...`)
8. Paste it in `.env.local` as `PINATA_JWT=eyJ...`

**Important Notes:**
- The token is only shown once! Save it immediately
- Never share this token publicly
- Free tier includes 1GB storage and 1000 pins/month

**Direct Link:** [https://app.pinata.cloud/developers/api-keys](https://app.pinata.cloud/developers/api-keys)

---

## 2. NEXT_PUBLIC_RPC_URL (REQUIRED) 🔴

**What it is:** Blockchain RPC endpoint URL for connecting to Ethereum/Polygon networks

**Where to get it:**

### Option A: Alchemy (Recommended)
1. Go to [https://www.alchemy.com](https://www.alchemy.com)
2. Sign up for free account
3. Create a new app:
   - **Network:** Choose your network (Polygon Mumbai for testnet, Polygon for mainnet)
   - **Name:** "Hackathon Platform"
4. Click on your app
5. Click **"View Key"** or **"API Key"**
6. Copy the **HTTP URL** (looks like `https://polygon-mumbai.g.alchemy.com/v2/YOUR_KEY`)
7. Paste it in `.env.local` as `NEXT_PUBLIC_RPC_URL=https://...`

**For Local Development:**
- Use: `http://127.0.0.1:8545` (Hardhat node)
- No signup needed

**Direct Link:** [https://dashboard.alchemy.com](https://dashboard.alchemy.com)

### Option B: Infura
1. Go to [https://www.infura.io](https://www.infura.io)
2. Sign up for free account
3. Create a new project
4. Select your network (Polygon Mumbai, etc.)
5. Copy the endpoint URL
6. Paste it in `.env.local`

**Direct Link:** [https://app.infura.io](https://app.infura.io)

---

## 3. NEXT_PUBLIC_FACTORY_ADDRESS (REQUIRED AFTER DEPLOYMENT) 🔴

**What it is:** The deployed HackathonFactory contract address

**Where to get it:**
1. Deploy contracts: `npm run hardhat:deploy:local`
2. Look for this line in the terminal output:
   ```
   HackathonFactory deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
   ```
3. Copy the address (starts with `0x...`)
4. Paste it in `.env.local` as `NEXT_PUBLIC_FACTORY_ADDRESS=0x...`

**Note:** This is automatically written to `src/config/contracts.ts` by the deployment script, but you should also add it to `.env.local` for consistency.

---

## 4. NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID (OPTIONAL) 🟡

**What it is:** Project ID for WalletConnect integration (allows more wallet options)

**Where to get it:**
1. Go to [https://cloud.walletconnect.com](https://cloud.walletconnect.com)
2. Sign up for free account
3. Click **"Create New Project"**
4. Fill in:
   - **Project Name:** "Hackathon Platform"
   - **Homepage URL:** Your app URL (or `http://localhost:3000` for dev)
5. Click **"Create"**
6. Copy the **Project ID** (looks like `a1b2c3d4e5f6g7h8i9j0`)
7. Paste it in `.env.local` as `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=...`

**Note:** This is optional. Without it, users can still connect with MetaMask and other injected wallets.

**Direct Link:** [https://cloud.walletconnect.com](https://cloud.walletconnect.com)

---

## 5. ETHERSCAN_API_KEY (OPTIONAL) 🟡

**What it is:** API key for verifying contracts on Etherscan/Polygonscan

**Where to get it:**
1. Go to [https://polygonscan.com](https://polygonscan.com) (for Polygon) or [https://etherscan.io](https://etherscan.io) (for Ethereum)
2. Sign up for free account
3. Go to **API-KEYs** section
4. Click **"Add"** to create new API key
5. Name it (e.g., "Hackathon Platform")
6. Copy the API key
7. Paste it in `.env.local` as `ETHERSCAN_API_KEY=...`

**Note:** Only needed if you want to verify contracts after deployment. Not required for local development.

**Direct Links:**
- Polygon: [https://polygonscan.com/myapikey](https://polygonscan.com/myapikey)
- Ethereum: [https://etherscan.io/myapikey](https://etherscan.io/myapikey)

---

## 6. PRIVATE_KEY (OPTIONAL - TESTNET ONLY) 🟡

**What it is:** Private key of a wallet used for deploying contracts

**⚠️ WARNING:**
- **NEVER use your main wallet's private key!**
- **ONLY use a dedicated test account with minimal funds**
- **NEVER commit this to git**

**Where to get it (Test Account):**

### Option A: Create New Test Account
1. Install MetaMask
2. Create a new account (not your main one)
3. Go to **Settings** → **Security & Privacy**
4. Click **"Show Private Key"**
5. Enter your password
6. Copy the private key (starts with `0x...`)
7. **Fund it with testnet ETH** (use a faucet)
8. Paste it in `.env.local` as `PRIVATE_KEY=0x...`

### Option B: Use Hardhat Test Account
- For local development, Hardhat provides test accounts automatically
- No need to set this for local deployment

**Testnet Faucets:**
- Mumbai (Polygon): [https://faucet.polygon.technology](https://faucet.polygon.technology)
- Goerli: [https://goerli-faucet.pk910.de](https://goerli-faucet.pk910.de)

---

## 7. CHAIN_ID (AUTO-SET) 🟢

**What it is:** Blockchain network ID

**Values:**
- `1337` or `31337` - Local Hardhat network
- `80001` - Polygon Mumbai testnet
- `137` - Polygon mainnet
- `1` - Ethereum mainnet
- `5` - Goerli testnet

**Note:** Usually auto-detected, but you can set it manually if needed.

---

## Example .env.local File

Here's a complete example for local development:

```env
# Local Development
NEXT_PUBLIC_RPC_URL=http://127.0.0.1:8545
CHAIN_ID=1337

# Pinata (get from https://app.pinata.cloud/developers/api-keys)
PINATA_JWT=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYXRpb24iOnsiaWQiOiJkMz...

# Contract address (fill after deployment)
NEXT_PUBLIC_FACTORY_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3

# Optional
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=abc123def456
```

---

## Verification Checklist

After setting up `.env.local`, verify:

1. ✅ **PINATA_JWT** is set (required for file uploads)
2. ✅ **NEXT_PUBLIC_RPC_URL** is set (required for blockchain connection)
3. ✅ **NEXT_PUBLIC_FACTORY_ADDRESS** is set after deployment
4. ✅ All values are correct (no typos)
5. ✅ File is named `.env.local` (not `.env.local.txt`)
6. ✅ File is in the project root directory

---

## Troubleshooting

### "PINATA_JWT not configured"
- Check that `.env.local` exists in the project root
- Verify the variable name is exactly `PINATA_JWT`
- Restart the Next.js dev server after adding env vars

### "Contract not found"
- Ensure `NEXT_PUBLIC_FACTORY_ADDRESS` is set
- Verify the address is correct (starts with `0x`)
- Check you're connected to the correct network

### "RPC URL error"
- Verify `NEXT_PUBLIC_RPC_URL` is correct
- Check your Alchemy/Infura account is active
- For local dev, ensure Hardhat node is running

---

## Security Best Practices

1. ✅ **Never commit `.env.local` to git** (it's in `.gitignore`)
2. ✅ **Use different keys for dev/prod**
3. ✅ **Rotate keys if exposed**
4. ✅ **Use test accounts for PRIVATE_KEY** (never main wallet)
5. ✅ **Don't share your PINATA_JWT publicly**

---

## Need Help?

- Pinata Support: [https://docs.pinata.cloud](https://docs.pinata.cloud)
- Alchemy Support: [https://docs.alchemy.com](https://docs.alchemy.com)
- Project Issues: Check the README.md file

