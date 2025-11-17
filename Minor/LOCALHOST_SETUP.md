# Localhost Setup - Get Test Tokens

## Quick Setup for Local Testing

### Step 1: Start Hardhat Node

In a terminal, run:
```bash
npm run hardhat:node
```

This will:
- Start a local blockchain at `http://127.0.0.1:8545`
- Display 20 test accounts with private keys
- Each account has **10,000 ETH** for testing

### Step 2: Copy Test Account Details

When Hardhat node starts, you'll see output like:

```
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

Account #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 (10000 ETH)
Private Key: 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d
...
```

**Copy one of the private keys** (you'll import it to MetaMask).

### Step 3: Add Localhost Network to MetaMask

1. Open MetaMask
2. Click network dropdown → "Add Network" → "Add a network manually"
3. Fill in:
   - **Network Name:** `Localhost 8545`
   - **RPC URL:** `http://127.0.0.1:8545`
   - **Chain ID:** `1337`
   - **Currency Symbol:** `ETH`
   - **Block Explorer URL:** (leave empty)
4. Click "Save"

### Step 4: Import Test Account to MetaMask

1. In MetaMask, click account menu → "Import Account"
2. Select "Private Key"
3. Paste the private key you copied from Hardhat node
4. Click "Import"

You should now see:
- ✅ Account imported
- ✅ Balance: 10,000 ETH
- ✅ Network: Localhost 8545

### Step 5: Connect Wallet in App

1. Open http://localhost:3000
2. Click "Connect Wallet"
3. Select the imported account
4. Approve connection

### Step 6: Test the Application

Now you can:
- ✅ Create hackathons (no gas fees on localhost!)
- ✅ Register for hackathons
- ✅ Submit projects
- ✅ All transactions are instant on localhost

## Troubleshooting

### "Network not found"
- Ensure Hardhat node is running
- Check MetaMask is on "Localhost 8545" network
- Verify RPC URL is `http://127.0.0.1:8545`

### "Insufficient funds"
- Hardhat accounts come with 10,000 ETH
- If you need more, use a different account from the Hardhat node output

### "Cannot connect to network"
- Check Hardhat node is running: `npm run hardhat:node`
- Verify it's listening on port 8545
- Restart Hardhat node if needed

## Quick Commands

```bash
# Terminal 1: Start Hardhat node
npm run hardhat:node

# Terminal 2: Deploy contracts (if not already deployed)
npm run hardhat:deploy:local

# Terminal 3: Start frontend
npm run dev
```

## Test Accounts Available

Hardhat provides 20 test accounts, each with:
- **10,000 ETH** balance
- Private keys shown in console
- Ready to use immediately

You can import multiple accounts to test different user roles (organizer, participant, etc.).

## Summary

✅ Hardhat node running → Provides test accounts with ETH
✅ Import account to MetaMask → Use private key from Hardhat output
✅ Connect to localhost network → Chain ID 1337
✅ Start testing → All transactions are free and instant!

