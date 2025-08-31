# Blockchain KYC — Starter (Solidity + Hardhat + Node + React + IPFS)

A minimal, end-to-end starter you can run locally in minutes.

**Stack**
- Smart contract: Solidity + Hardhat
- Backend API: Node.js + Express + Ethers + ipfs-http-client
- Frontend: React + Vite
- Storage: IPFS (via Infura or local node)
- Network: Hardhat local chain by default (Sepolia ready)

---

## 0) Requirements
- Node 18+ and npm
- Git (optional)
- (Optional) Infura IPFS Project ID/Secret or a local IPFS node

---

## 1) Install

```bash
# in the project root
cd smart-contract
npm i

cd ../backend
npm i

cd ../frontend
npm i
```

---

## 2) Run a local blockchain (Hardhat)
```bash
cd smart-contract
npm run chain
```
Keep this terminal open.

In a new terminal, deploy the contract:
```bash
cd smart-contract
npm run deploy:local
```
This prints the contract address. Copy it.

---

## 3) Configure backend
Create `backend/.env` from `.env.example` and fill values:
- `RPC_URL=http://127.0.0.1:8545`
- `PRIVATE_KEY` = one of the Hardhat accounts (from the node output) — **admin/verifier**
- `CONTRACT_ADDRESS` = address printed by deploy script
- (Optional IPFS) `IPFS_PROJECT_ID`, `IPFS_PROJECT_SECRET` for Infura IPFS

Then run:
```bash
cd backend
npm run dev
```
Backend starts on `http://localhost:4000`.

---

## 4) Run frontend
Create `frontend/.env` from `.env.example` if you want to point to a non-default API URL.
```bash
cd frontend
npm run dev
```
Open the URL shown (usually `http://localhost:5173`).

---

## 5) Basic Flow
1. In the frontend, as a **Customer**, upload a document (PDF/Image).  
   - The backend pins it to IPFS and calls `submitKYC(ipfsHash)`.
2. As **Verifier/Admin** (the wallet whose private key is in backend `.env`), click **Verify** on a given address to approve KYC (calls `verifyKYC(customer)`).
3. Anyone can **Check** a customer's KYC status & IPFS hash.

---

## 6) Testnet (Sepolia) — optional
- Set `RPC_URL` to an Ethereum Sepolia endpoint (Infura/Alchemy).
- Fund your deployer/admin wallet with test ETH.
- `npm run deploy:sepolia` in `smart-contract` (edit `hardhat.config.js` for keys).
- Update backend `.env` with deployed `CONTRACT_ADDRESS` and matching `PRIVATE_KEY`.
- Frontend keeps working; it only calls your backend API.

---

## 7) Notes
- This is a starter. Add proper auth, roles, input validation, encryption-at-rest, and KMS/HSM for production.
- Don’t store raw PII on-chain. Only store **hashes/URIs**. Consider client-side encryption for GDPR/DPDP compliance.
- Every access should be consent-gated; see the `consents` mapping in the contract for a simple pattern.

Happy building!
