# Decentralized Hackathon Platform

A production-ready, full-stack decentralized hackathon platform built on EVM-compatible chains (Ethereum, Polygon) with IPFS storage via Pinata. This platform enables multiple concurrent hackathons, wallet-based authentication, file submissions, and transparent prize distribution.

## Features

- **Decentralized**: All structured data stored on-chain, files/metadata on IPFS
- **Multi-Hackathon Support**: Factory pattern allows unlimited concurrent hackathons
- **Wallet Authentication**: Connect with MetaMask or any Web3 wallet
- **File Submissions**: Upload ZIP, PDF, images via IPFS
- **Fixed Prize Model**: Transparent prize distribution per hackathon
- **Modern UI**: Built with Next.js 14, Tailwind CSS, and shadcn/ui

## Tech Stack

### Smart Contracts
- **Solidity 0.8.24** with OpenZeppelin
- **Hardhat** for development, testing, and deployment
- **Ethers.js v6** for contract interactions

### Frontend
- **Next.js 14** (App Router) with TypeScript
- **Tailwind CSS** + **shadcn/ui** for styling
- **wagmi** + **viem** for Web3 interactions
- **RainbowKit** for wallet connection UI

### Storage
- **Pinata** for IPFS file and JSON pinning
- All metadata stored as IPFS URIs (ipfs:// format)

## Prerequisites

- Node.js 18+ and npm/pnpm
- MetaMask or compatible Web3 wallet
- Pinata account (for IPFS storage)
- RPC endpoint (Alchemy, Infura, or local node)

## Setup Instructions

### 1. Clone and Install

```bash
# Install dependencies
npm install
# or
pnpm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in the required values:

- `PINATA_JWT`: Get from [Pinata API Keys](https://app.pinata.cloud/developers/api-keys)
- `NEXT_PUBLIC_RPC_URL`: Your RPC endpoint (Alchemy/Infura)
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`: Optional, for WalletConnect
- `PRIVATE_KEY`: Only needed for contract deployment (use a test account)

### 3. Compile Contracts

```bash
npm run hardhat:compile
```

### 4. Start Local Hardhat Node

In a separate terminal:

```bash
npm run hardhat:node
```

This starts a local blockchain at `http://127.0.0.1:8545`.

### 5. Deploy Contracts (Local)

In another terminal:

```bash
npm run hardhat:deploy:local
```

This will:
- Deploy `HackathonFactory` contract
- Export ABIs to `src/abis/`
- Write contract addresses to `src/config/contracts.ts`

**Note**: Update `src/config/contracts.ts` with the deployed factory address if it doesn't auto-update.

### 6. Run Tests

```bash
npm run hardhat:test
```

### 7. Start Frontend

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment

### Deploy Contracts to Testnet/Mainnet

1. Update `hardhat.config.ts` with your network configuration
2. Set `PRIVATE_KEY` in `.env.local` (use a dedicated account)
3. Deploy:

```bash
# Mumbai testnet
npm run hardhat:deploy:mumbai

# Or custom network
npx hardhat run scripts/deploy.ts --network <network-name>
```

4. Update `src/config/contracts.ts` with deployed addresses
5. Verify contracts (optional):

```bash
npx hardhat verify --network mumbai <CONTRACT_ADDRESS> <CONSTRUCTOR_ARGS>
```

### Deploy Frontend

#### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

#### Other Platforms

Build the Next.js app:

```bash
npm run build
npm start
```

## Project Structure

```
.
├── contracts/              # Solidity smart contracts
│   ├── HackathonFactory.sol
│   └── Hackathon.sol
├── scripts/               # Hardhat deployment scripts
│   └── deploy.ts
├── test/                 # Hardhat tests
│   ├── HackathonFactory.test.ts
│   └── Hackathon.test.ts
├── src/
│   ├── app/              # Next.js app router pages
│   │   ├── page.tsx      # Landing page
│   │   ├── hackathons/   # Hackathon pages
│   │   ├── create/       # Create hackathon
│   │   ├── dashboard/    # Organizer dashboard
│   │   └── api/          # API routes (IPFS proxy)
│   ├── components/       # React components
│   │   ├── ui/           # shadcn/ui components
│   │   ├── Navbar.tsx
│   │   ├── Hero.tsx
│   │   └── HackathonCard.tsx
│   ├── hooks/            # Custom React hooks
│   │   ├── useWallet.ts
│   │   ├── useContractRead.ts
│   │   ├── useContractWrite.ts
│   │   ├── useIPFS.ts
│   │   ├── useHackathonFactory.ts
│   │   └── useHackathon.ts
│   ├── lib/              # Utilities
│   │   ├── ipfs.ts       # Pinata IPFS integration
│   │   └── utils.ts      # Helper functions
│   ├── config/           # Configuration
│   │   └── contracts.ts  # Contract addresses
│   ├── abis/             # Contract ABIs (auto-generated)
│   └── types/            # TypeScript types
├── examples/             # Example metadata JSON files
│   ├── hackathon.json
│   └── submission.json
└── README.md
```

## Usage Guide

### Creating a Hackathon

1. Connect your wallet
2. Navigate to `/create`
3. Fill in hackathon details:
   - Title, description, banner image
   - Timeline (registration, submission, judging end dates)
   - Prize amounts (in ETH)
4. Submit - banner and metadata are uploaded to IPFS, then contract is created

### Registering for a Hackathon

1. Browse hackathons at `/hackathons`
2. Click on a hackathon to view details
3. Click "Register" (if registration period is open)
4. Confirm transaction in wallet

### Submitting a Project

1. Navigate to hackathon detail page
2. Click "Submit Project" (must be registered and in submission period)
3. Fill in project details:
   - Title, description
   - Repository URL, demo URL (optional)
   - Upload files (ZIP, PDF, images)
4. Files are uploaded to IPFS, metadata JSON created and pinned
5. Submit transaction to store submission CID on-chain

### Viewing Submissions

- All submissions are visible on the hackathon detail page
- Click on submission to view metadata (fetched from IPFS)
- Organizers can view all participants and submissions in dashboard

## IPFS Integration

### Pinata Setup

1. Create account at [Pinata](https://pinata.cloud)
2. Generate JWT API key at [API Keys](https://app.pinata.cloud/developers/api-keys)
3. Add `PINATA_JWT` to `.env.local`

### How It Works

- **Client-side uploads**: Files are sent to `/api/ipfs/upload` route (secure proxy)
- **Server-side**: Route uses `PINATA_JWT` to upload to Pinata
- **Metadata**: JSON objects are pinned via Pinata SDK
- **URIs**: All IPFS URIs use `ipfs://<CID>` format
- **Gateway**: Content fetched via Pinata gateway with fallback to public gateways

## Metadata Schemas

### Hackathon Metadata (`examples/hackathon.json`)

```json
{
  "title": "ETH India Hackathon",
  "description": "Build the future of Web3",
  "banner": "ipfs://<CID>",
  "registrationEnd": "2026-01-10T00:00:00Z",
  "submissionEnd": "2026-01-13T00:00:00Z",
  "judgingEnd": "2026-01-20T00:00:00Z",
  "prizes": [
    { "rank": 1, "amountWei": "1000000000000000000000" }
  ],
  "tags": ["web3", "defi"],
  "contact": "organizer@example.com"
}
```

### Submission Metadata (`examples/submission.json`)

```json
{
  "title": "AI Web3 DAO",
  "description": "AI + Blockchain project",
  "team": ["0xAb...123"],
  "repo": "https://github.com/abc/xyz",
  "demo": "https://demo.example.com",
  "files": [
    { "name": "presentation.pdf", "uri": "ipfs://<CID>" }
  ],
  "timestamp": "2026-01-12T12:00:00Z"
}
```

## Testing

Run Hardhat tests:

```bash
npm run hardhat:test
```

Tests cover:
- Factory contract creation
- Hackathon registration and submissions
- Timeline validation
- Prize distribution
- Edge cases (duplicate registration, invalid periods, etc.)

## Security Notes

- **Never commit** `.env.local` or private keys
- Use dedicated accounts for deployments (not main wallets)
- Validate all user inputs on both client and contract side
- IPFS content is public - don't upload sensitive data
- Review contract code before mainnet deployment

## Troubleshooting

### "PINATA_JWT not configured"
- Ensure `.env.local` exists with `PINATA_JWT` set
- Restart Next.js dev server after adding env vars

### Contract not found
- Verify `src/config/contracts.ts` has correct factory address
- Ensure contracts are deployed to the network you're connected to

### IPFS upload fails
- Check Pinata JWT is valid
- Verify file size < 100 MB
- Check network connectivity

### Wallet connection issues
- Ensure MetaMask is installed
- Switch to correct network (localhost:8545 for local dev)
- Clear browser cache if needed

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes and test thoroughly
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- Open an issue on GitHub
- Check documentation in `/docs` (if available)

---

**Built with ❤️ for the Web3 community**

