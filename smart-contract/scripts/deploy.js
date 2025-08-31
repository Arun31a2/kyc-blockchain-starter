const hre = require('hardhat');

async function main() {
  const KYC = await hre.ethers.getContractFactory('KYC');
  const kyc = await KYC.deploy();
  await kyc.deployed();
  console.log('KYC deployed to:', kyc.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
