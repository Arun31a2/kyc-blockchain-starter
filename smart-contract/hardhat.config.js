require('@nomicfoundation/hardhat-toolbox');

const PRIVATE_KEY = process.env.PRIVATE_KEY || '0x' + '11'*32; // dummy default for local
const SEPOLIA_RPC = process.env.SEPOLIA_RPC || '';

module.exports = {
  solidity: '0.8.24',
  networks: {
    localhost: {
      url: 'http://127.0.0.1:8545'
    },
    sepolia: {
      url: SEPOLIA_RPC || 'https://sepolia.infura.io/v3/YOUR_KEY',
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : []
    }
  }
};
