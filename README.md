# TipGreeter — Base Batch Day 2

TipGreeter is a minimal dApp that lets users send short messages with optional ETH tips on Base Sepolia. This repository contains both the smart contract (Foundry) and the frontend (Next.js) integrated with Coinbase OnchainKit.

## Project layout

```bash
base-batch-day2/
├── contract/      # Smart contracts (Foundry)
├── web/           # Frontend (Next.js + OnchainKit)
```

## Contract

- Contract Address: [0xD85831971F4F57bB2cC8fCa78F87536cf7A4c933](https://sepolia.basescan.org/address/0xD85831971F4F57bB2cC8fCa78F87536cf7A4c933)

## Quick start

Prerequisites:

- Foundry (foundryup)
- Node.js 18+
- Yarn or npm

### Step 1 — Prepare the contracts

```bash
cd contract
cp .env.example .env
source .env
# Edit contract/.env and set PRIVATE_KEY (without 0x) and CONTRACT_ADDRESS if needed
forge build
```

### Step 2 — Deploy (with Foundry script)

Use the included Foundry deployment script `script/Deploy.s.sol`:

```bash
# Deploy using the Deploy script (replace <YOUR_RPC_URL> with your RPC)
forge script script/Deploy.s.sol:Deploy --rpc-url <YOUR_RPC_URL> --broadcast

# If you have an alias in foundry.toml you can also use:
forge script script/Deploy.s.sol:Deploy --rpc-url base_sepolia --broadcast
```

Save the contract address output from the deploy.

### Step 3 — Export ABI to the frontend

```bash
python3 -c "import json; data = json.load(open('out/TipGreeter.sol/TipGreeter.json')); json.dump(data['abi'], open('../web/src/contracts/TipGreeter.abi.json', 'w'), indent=2)"
```

### Step 4 — Setup frontend environment

```bash
cd ../web
cp .env.local.example .env.local
# Edit web/.env.local and add:
# NEXT_PUBLIC_ONCHAINKIT_API_KEY=your_api_key
# NEXT_PUBLIC_CDP_PROJECT_ID=your_project_id
# NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
```

### Step 5 — Install & run frontend

```bash
cd ../web
yarn install
yarn dev
# or: npm install && npm run dev
```

Open <http://localhost:3000> in your browser.

## Interacting with the deployed contract (Foundry)

The repository includes `script/Interact.s.sol` to send test messages and withdraw tips.

```bash
# Add CONTRACT_ADDRESS to contract/.env then run:
forge script script/Interact.s.sol:Interact --rpc-url base_sepolia --broadcast

# To call the withdraw helper in the script (calls withdrawTips):
forge script script/Interact.s.sol:Interact --rpc-url base_sepolia --broadcast --sig "withdraw()"
```

## Notes & troubleshooting

- If you see an error when opening the Coinbase Onramp page (pay.coinbase.com), verify that your Onramp configuration in the Coinbase Developer Dashboard does not enforce "secure initialization" for local testing.
- Make sure `NEXT_PUBLIC_ONCHAINKIT_API_KEY` and `NEXT_PUBLIC_CDP_PROJECT_ID` are set.
- Keep your private keys out of git. `.env` and `.env.local` are ignored by default.

## Useful commands

Contracts

```bash
forge build
forge test
forge script script/Deploy.s.sol:Deploy --rpc-url base_sepolia --broadcast
```

Frontend

```bash
yarn dev
yarn build
yarn start
```

## Security

- Keep private keys out of git. Use `.env` files and add them to `.gitignore`.
- Example `.env.local` is provided at `web/.env.local.example`.

**Author: Moises Cisneros**
