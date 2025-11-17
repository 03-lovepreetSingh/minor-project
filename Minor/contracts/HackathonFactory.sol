// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./Hackathon.sol";

/**
 * @title HackathonFactory
 * @notice Factory contract to create and manage multiple hackathon instances
 * @dev Maintains a registry of all deployed hackathon contract addresses
 * Gas optimization: Stores only addresses in array, metadata stored off-chain
 */
contract HackathonFactory {
    // Array of all hackathon contract addresses
    address[] public hackathons;
    
    // Mapping from hackathon address to index (for quick lookup)
    mapping(address => uint256) public hackathonIndex;
    
    // Event emitted when a new hackathon is created
    event HackathonCreated(
        uint256 indexed id,
        address indexed hackathonAddress,
        address indexed organizer,
        string metadataCID
    );
    
    /**
     * @notice Create a new hackathon
     * @param _metadataCID IPFS CID for hackathon metadata (ipfs:// format)
     * @param _organizer Address of the hackathon organizer
     * @param _registrationEnd Unix timestamp when registration closes
     * @param _submissionEnd Unix timestamp when submissions close
     * @param _judgingEnd Unix timestamp when judging ends
     * @param _prizes Array of prize amounts in wei (ordered by rank)
     * @return hackathonAddress Address of the newly deployed Hackathon contract
     */
    function createHackathon(
        string calldata _metadataCID,
        address _organizer,
        uint256 _registrationEnd,
        uint256 _submissionEnd,
        uint256 _judgingEnd,
        uint256[] calldata _prizes
    ) external returns (address) {
        require(bytes(_metadataCID).length > 0, "Invalid metadata CID");
        require(_organizer != address(0), "Invalid organizer");
        require(_registrationEnd > block.timestamp, "Registration end must be in future");
        require(_prizes.length > 0, "Must have at least one prize");
        
        // Deploy new Hackathon contract
        Hackathon newHackathon = new Hackathon(
            _metadataCID,
            _organizer,
            _registrationEnd,
            _submissionEnd,
            _judgingEnd,
            _prizes
        );
        
        address hackathonAddress = address(newHackathon);
        
        // Add to registry
        hackathonIndex[hackathonAddress] = hackathons.length;
        hackathons.push(hackathonAddress);
        
        // Emit event
        emit HackathonCreated(
            hackathons.length - 1,
            hackathonAddress,
            _organizer,
            _metadataCID
        );
        
        return hackathonAddress;
    }
    
    /**
     * @notice Get all hackathon addresses
     * @return Array of all hackathon contract addresses
     */
    function getAllHackathons() external view returns (address[] memory) {
        return hackathons;
    }
    
    /**
     * @notice Get total number of hackathons
     * @return Total count of created hackathons
     */
    function getHackathonCount() external view returns (uint256) {
        return hackathons.length;
    }
}

