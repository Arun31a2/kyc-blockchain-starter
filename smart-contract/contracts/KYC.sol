// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract KYC {
    struct Customer {
        string kycHash;   // IPFS CID (do NOT store raw docs on-chain)
        bool verified;
    }

    address public admin;
    mapping(address => Customer) private customers;
    mapping(address => mapping(address => bool)) private consents; 
    // consents[customer][viewer] => allowed?

    event Submitted(address indexed customer, string kycHash);
    event Verified(address indexed customer, address indexed admin);
    event ConsentUpdated(address indexed customer, address indexed viewer, bool allowed);

    modifier onlyAdmin() {
        require(msg.sender == admin, 'Only admin');
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function submitKYC(string memory _kycHash) external {
        customers[msg.sender] = Customer({kycHash: _kycHash, verified: false});
        emit Submitted(msg.sender, _kycHash);
    }

    function verifyKYC(address _customer) external onlyAdmin {
        require(bytes(customers[_customer].kycHash).length != 0, 'No KYC');
        customers[_customer].verified = true;
        emit Verified(_customer, msg.sender);
    }

    function setConsent(address viewer, bool allowed) external {
        consents[msg.sender][viewer] = allowed;
        emit ConsentUpdated(msg.sender, viewer, allowed);
    }

    function getKYC(address _customer) external view returns (string memory, bool) {
        // Viewer must be the customer, admin, or consented
        require(
            msg.sender == _customer || msg.sender == admin || consents[_customer][msg.sender],
            'Not authorized'
        );
        Customer memory c = customers[_customer];
        return (c.kycHash, c.verified);
    }
}
