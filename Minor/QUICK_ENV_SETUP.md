# Quick Environment Setup

## Step 1: Create .env.local File

Create a file named `.env.local` in the project root with the following content:

```env
# REQUIRED VARIABLES
NEXT_PUBLIC_RPC_URL=http://127.0.0.1:8545
CHAIN_ID=1337
PINATA_JWT=your_pinata_jwt_token_here
NEXT_PUBLIC_FACTORY_ADDRESS=0x0000000000000000000000000000000000000000

# OPTIONAL VARIABLES
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id
ETHERSCAN_API_KEY=your_etherscan_api_key
PRIVATE_KEY=your_private_key_for_testnet_deployment_only
```

---

## Step 2: Get Your PINATA_JWT (REQUIRED) 🔴

**This is the most important variable!**

1. **Go to:** https://app.pinata.cloud/developers/api-keys
2. **Sign up/Login** to Pinata (free account)
3. **Click "New Key"**
4. **Enable permissions:**
   - ✅ `pinFileToIPFS`
   - ✅ `pinJSONToIPFS`
5. **Copy the JWT token** (starts with `eyJ...`)
6. **Paste it** in `.env.local` replacing `your_pinata_jwt_token_here`

**Direct Link:** https://app.pinata.cloud/developers/api-keys

---

## Step 3: Get Your RPC URL (REQUIRED) 🔴

### For Local Development:
- Use: `http://127.0.0.1:8545` (already set above)
- No signup needed

### For Testnet/Mainnet:
1. **Go to:** https://www.alchemy.com (or https://www.infura.io)
2. **Sign up** for free account
3. **Create a new app**
4. **Select network:** Polygon Mumbai (testnet) or Polygon (mainnet)
5. **Copy the HTTP URL** (looks like `https://polygon-mumbai.g.alchemy.com/v2/YOUR_KEY`)
6. **Replace** `NEXT_PUBLIC_RPC_URL` in `.env.local`

**Direct Link:** https://dashboard.alchemy.com

---

## Step 4: Get Factory Address (After Deployment)

1. **Deploy contracts:** `npm run hardhat:deploy:local`
2. **Copy the address** from terminal output:
   ```
   HackathonFactory deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
   ```
3. **Replace** `NEXT_PUBLIC_FACTORY_ADDRESS` in `.env.local`

---

## Step 5: Optional Variables

### WalletConnect Project ID (Optional)
- **Get from:** https://cloud.walletconnect.com
- **Not required** - MetaMask will work without it

### Etherscan API Key (Optional)
- **Get from:** https://polygonscan.com/myapikey
- **Only needed** for contract verification

### Private Key (Optional - Testnet Only)
- **⚠️ WARNING:** Only use a test account!
- **Get from:** MetaMask → Settings → Security → Show Private Key
- **Only needed** for testnet deployment

---

## Summary: What You MUST Provide

| Variable | Required? | Where to Get |
|----------|-----------|--------------|
| `PINATA_JWT` | ✅ **YES** | https://app.pinata.cloud/developers/api-keys |
| `NEXT_PUBLIC_RPC_URL` | ✅ **YES** | http://127.0.0.1:8545 (local) or Alchemy/Infura |
| `NEXT_PUBLIC_FACTORY_ADDRESS` | ✅ **YES** | After running `npm run hardhat:deploy:local` |
| `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` | ❌ No | https://cloud.walletconnect.com (optional) |
| `ETHERSCAN_API_KEY` | ❌ No | https://polygonscan.com/myapikey (optional) |
| `PRIVATE_KEY` | ❌ No | MetaMask (only for testnet deployment) |

---

## Quick Start (Minimum Required)

For local development, you only need:

1. **PINATA_JWT** - Get from https://app.pinata.cloud/developers/api-keys
2. **NEXT_PUBLIC_RPC_URL** - Already set to `http://127.0.0.1:8545`
3. **NEXT_PUBLIC_FACTORY_ADDRESS** - Get after deployment

That's it! The rest are optional.

---

## Need More Details?

See `ENV_SETUP_GUIDE.md` for detailed step-by-step instructions with screenshots and troubleshooting.

