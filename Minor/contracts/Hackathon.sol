// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title Hackathon
 * @notice Manages a single hackathon: registrations, submissions, and prize distribution
 * @dev All metadata stored off-chain on IPFS (ipfs://CID format)
 * Gas optimization: Only stores minimal on-chain data (CIDs as strings, addresses, timestamps)
 */
contract Hackathon is Ownable, ReentrancyGuard {
    // IPFS CID for hackathon metadata JSON
    string public metadataCID;
    
    address public organizer;
    
    // Timestamps (Unix epoch seconds)
    uint256 public registrationEnd;
    uint256 public submissionEnd;
    uint256 public judgingEnd;
    
    // Fixed prize amounts in wei (index 0 = 1st place, 1 = 2nd place, etc.)
    uint256[] public prizes;
    
    // Participant addresses
    address[] private participants;
    mapping(address => bool) public isParticipant;
    
    // Submission structure
    struct Submission {
        address submitter;
        string submissionCID; // IPFS CID for submission metadata JSON
        uint256 timestamp;
    }
    
    Submission[] public submissions;
    mapping(address => bool) public hasSubmitted;
    
    // Events
    event ParticipantRegistered(address indexed participant, uint256 timestamp);
    event ProjectSubmitted(address indexed submitter, string indexed submissionCID, uint256 timestamp);
    event PrizesDistributed(address[] winners, uint256[] amounts);
    
    /**
     * @notice Constructor initializes hackathon parameters
     * @param _metadataCID IPFS CID for hackathon metadata (ipfs:// format)
     * @param _organizer Address of the hackathon organizer
     * @param _registrationEnd Unix timestamp when registration closes
     * @param _submissionEnd Unix timestamp when submissions close
     * @param _judgingEnd Unix timestamp when judging ends
     * @param _prizes Array of prize amounts in wei (ordered by rank)
     */
    constructor(
        string memory _metadataCID,
        address _organizer,
        uint256 _registrationEnd,
        uint256 _submissionEnd,
        uint256 _judgingEnd,
        uint256[] memory _prizes
    ) Ownable(_organizer) {
        require(_registrationEnd < _submissionEnd, "Invalid timeline");
        require(_submissionEnd < _judgingEnd, "Invalid timeline");
        require(_prizes.length > 0, "Must have at least one prize");
        
        metadataCID = _metadataCID;
        organizer = _organizer;
        registrationEnd = _registrationEnd;
        submissionEnd = _submissionEnd;
        judgingEnd = _judgingEnd;
        prizes = _prizes;
    }
    
    /**
     * @notice Register as a participant
     * @dev Reverts if registration period has ended or already registered
     */
    function register() external {
        require(block.timestamp <= registrationEnd, "Registration period ended");
        require(!isParticipant[msg.sender], "Already registered");
        
        participants.push(msg.sender);
        isParticipant[msg.sender] = true;
        
        emit ParticipantRegistered(msg.sender, block.timestamp);
    }
    
    /**
     * @notice Submit a project (stores IPFS CID of submission metadata)
     * @param _submissionCID IPFS CID for submission metadata JSON (ipfs:// format)
     * @dev Reverts if not registered, submission period ended, or already submitted
     */
    function submitProject(string calldata _submissionCID) external {
        require(isParticipant[msg.sender], "Not registered");
        require(block.timestamp <= submissionEnd, "Submission period ended");
        require(!hasSubmitted[msg.sender], "Already submitted");
        require(bytes(_submissionCID).length > 0, "Invalid CID");
        
        submissions.push(Submission({
            submitter: msg.sender,
            submissionCID: _submissionCID,
            timestamp: block.timestamp
        }));
        
        hasSubmitted[msg.sender] = true;
        
        emit ProjectSubmitted(msg.sender, _submissionCID, block.timestamp);
    }
    
    /**
     * @notice Get all participant addresses
     * @return Array of participant addresses
     */
    function getParticipants() external view returns (address[] memory) {
        return participants;
    }
    
    /**
     * @notice Get all submissions
     * @return Array of Submission structs
     */
    function getSubmissions() external view returns (Submission[] memory) {
        return submissions;
    }
    
    /**
     * @notice Distribute prizes to winners (only organizer, after judging ends)
     * @param _winners Array of winner addresses (ordered by rank, must match prizes length)
     * @dev Transfers fixed prize amounts to winners. Requires contract to have sufficient balance.
     * Gas optimization: Single loop for transfers, uses ReentrancyGuard for safety
     */
    function distributePrizes(address[] calldata _winners) external onlyOwner nonReentrant {
        require(block.timestamp >= judgingEnd, "Judging not ended");
        require(_winners.length == prizes.length, "Winners count must match prizes count");
        
        // Transfer prizes
        for (uint256 i = 0; i < _winners.length; i++) {
            require(_winners[i] != address(0), "Invalid winner address");
            require(prizes[i] > 0, "Prize amount must be > 0");
            
            (bool success, ) = _winners[i].call{value: prizes[i]}("");
            require(success, "Prize transfer failed");
        }
        
        emit PrizesDistributed(_winners, prizes);
    }
    
    /**
     * @notice Get hackathon state information
     * @return _metadataCID IPFS CID for hackathon metadata
     * @return _organizer Organizer address
     * @return _registrationEnd Registration end timestamp
     * @return _submissionEnd Submission end timestamp
     * @return _judgingEnd Judging end timestamp
     * @return _prizes Array of prize amounts
     * @return _participantCount Number of registered participants
     * @return _submissionCount Number of submissions
     */
    function getHackathonInfo() external view returns (
        string memory _metadataCID,
        address _organizer,
        uint256 _registrationEnd,
        uint256 _submissionEnd,
        uint256 _judgingEnd,
        uint256[] memory _prizes,
        uint256 _participantCount,
        uint256 _submissionCount
    ) {
        return (
            metadataCID,
            organizer,
            registrationEnd,
            submissionEnd,
            judgingEnd,
            prizes,
            participants.length,
            submissions.length
        );
    }
    
    // Allow contract to receive ETH (for prize pool funding)
    receive() external payable {}
}

