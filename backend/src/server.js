import express from 'express';
import cors from 'cors';
import multer from 'multer';
import dotenv from 'dotenv';
import { create } from 'ipfs-http-client';
import { ethers } from 'ethers';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ dest: path.join(__dirname, '../uploads') });

// --- Blockchain setup ---
const { RPC_URL, PRIVATE_KEY, CONTRACT_ADDRESS, PORT } = process.env;
if (!RPC_URL || !PRIVATE_KEY || !CONTRACT_ADDRESS) {
  console.warn('⚠️  Missing RPC_URL / PRIVATE_KEY / CONTRACT_ADDRESS in .env');
}

const provider = new ethers.JsonRpcProvider(RPC_URL || 'http://127.0.0.1:8545');
const wallet = new ethers.Wallet(PRIVATE_KEY || ethers.Wallet.createRandom().privateKey, provider);

// ABI minimal (only what backend calls/reads)
const abi = [
  'function submitKYC(string _kycHash) external',
  'function verifyKYC(address _customer) external',
  'function getKYC(address _customer) external view returns (string, bool)',
  'function setConsent(address viewer, bool allowed) external'
];
const contract = new ethers.Contract(CONTRACT_ADDRESS || ethers.ZeroAddress, abi, wallet);

// --- IPFS setup ---
// Prefer Infura if creds provided, else attempt localhost
let ipfs;
if (process.env.IPFS_PROJECT_ID && process.env.IPFS_PROJECT_SECRET) {
  const auth =
    'Basic ' + Buffer.from(process.env.IPFS_PROJECT_ID + ':' + process.env.IPFS_PROJECT_SECRET).toString('base64');
  ipfs = create({
    host: 'ipfs.infura.io',
    port: 5001,
    protocol: 'https',
    headers: { authorization: auth }
  });
} else {
  ipfs = create({ url: 'http://127.0.0.1:5001' }); // requires a local IPFS daemon
}

// --- Routes ---

// Health
app.get('/api/health', (_req, res) => res.json({ ok: true }));

// Submit KYC: upload file -> IPFS -> on-chain hash
app.post('/api/kyc/submit', upload.single('file'), async (req, res) => {
  try {
    const customer = req.body.address; // EVM address of the customer
    if (!customer) return res.status(400).json({ error: 'Missing address' });
    if (!req.file) return res.status(400).json({ error: 'Missing file' });

    const filePath = req.file.path;
    const fileData = fs.readFileSync(filePath);
    const { cid } = await ipfs.add(fileData, { pin: true });

    // For privacy, you may encrypt the file before adding to IPFS (out of scope for starter)
    const kycHash = cid.toString();

    // Call contract via backend admin wallet on behalf of customer:
    // For a stricter model, make the customer sign and call directly from frontend.
    const tx = await contract.submitKYC(kycHash);
    await tx.wait();

    // Cleanup
    fs.unlinkSync(filePath);

    res.json({ ok: true, kycHash });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Verify KYC (admin only)
app.post('/api/kyc/verify', async (req, res) => {
  try {
    const { customer } = req.body;
    if (!customer) return res.status(400).json({ error: 'Missing customer' });
    const tx = await contract.verifyKYC(customer);
    const receipt = await tx.wait();
    res.json({ ok: true, txHash: receipt.transactionHash });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Set consent: customer allows a viewer to read their KYC
app.post('/api/kyc/consent', async (req, res) => {
  try {
    const { viewer, allowed } = req.body;
    if (!viewer) return res.status(400).json({ error: 'Missing viewer' });
    const tx = await contract.setConsent(viewer, !!allowed);
    const receipt = await tx.wait();
    res.json({ ok: true, txHash: receipt.transactionHash });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Get KYC status + IPFS hash (requires consent or admin)
app.get('/api/kyc/:address', async (req, res) => {
  try {
    const addr = req.params.address;
    const [hash, verified] = await contract.getKYC(addr);
    res.json({ address: addr, hash, verified });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

const port = Number(PORT || 4000);
app.listen(port, () => console.log(`✅ Backend running on http://localhost:${port}`));
