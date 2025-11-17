# Setup and Run Commands

Follow these commands in order to set up and run the decentralized hackathon platform.

## Initial Setup

```bash
# 1. Install dependencies
npm install
# or
pnpm install

# 2. Copy environment variables template
cp .env.example .env.local

# 3. Edit .env.local and add:
#    - PINATA_JWT (from https://app.pinata.cloud/developers/api-keys)
#    - NEXT_PUBLIC_RPC_URL (your RPC endpoint)
#    - Optional: NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID
```

## Compile Contracts

```bash
# Compile Solidity contracts
npm run hardhat:compile
```

## Start Local Development

### Terminal 1: Start Hardhat Node

```bash
# Start local Hardhat blockchain
npm run hardhat:node
```

This will:
- Start a local blockchain at `http://127.0.0.1:8545`
- Provide 20 test accounts with 10000 ETH each
- Keep running until you stop it (Ctrl+C)

### Terminal 2: Deploy Contracts

```bash
# Deploy contracts to local network
npm run hardhat:deploy:local
```

This will:
- Deploy `HackathonFactory` contract
- Export ABIs to `src/abis/`
- Write contract addresses to `src/config/contracts.ts`

**Note**: If addresses don't auto-update, manually copy the factory address from the terminal output to `src/config/contracts.ts`.

### Terminal 3: Start Frontend

```bash
# Start Next.js development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Run Tests

```bash
# Run Hardhat tests
npm run hardhat:test
```

## Deploy to Testnet

### Mumbai Testnet

```bash
# 1. Add to .env.local:
#    MUMBAI_RPC_URL=https://polygon-mumbai.g.alchemy.com/v2/yourKey
#    PRIVATE_KEY=your_private_key (use a test account)

# 2. Deploy
npm run hardhat:deploy:mumbai

# 3. Update src/config/contracts.ts with deployed address
# 4. Update NEXT_PUBLIC_RPC_URL in .env.local to Mumbai RPC
```

## Build for Production

```bash
# Build Next.js app
npm run build

# Start production server
npm start
```

## Example .env.local

```env
# RPC node
NEXT_PUBLIC_RPC_URL=http://127.0.0.1:8545
CHAIN_ID=1337

# Pinata
PINATA_JWT=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Contract addresses (after deployment)
NEXT_PUBLIC_FACTORY_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3

# Optional
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
```

## Troubleshooting

### Contracts not found
- Ensure Hardhat node is running
- Verify contract addresses in `src/config/contracts.ts`
- Check you're connected to the correct network in MetaMask

### IPFS upload fails
- Verify `PINATA_JWT` is set in `.env.local`
- Restart Next.js dev server after adding env vars
- Check file size < 100 MB

### Wallet connection issues
- Install MetaMask browser extension
- Add localhost:8545 network to MetaMask
- Import a test account from Hardhat node output

