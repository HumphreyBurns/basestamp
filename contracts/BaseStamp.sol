// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

contract BaseStamp is ERC1155, Ownable, Pausable {
    uint256 public constant STAMP_ID = 1;
    uint256 public pointsPerClaim = 10;
    uint256 public referralReward = 25;
    uint256 public totalClaims;

    mapping(address => uint256) public stampCount;
    mapping(address => uint256) public rewardPoints;
    mapping(address => address) public referrer;

    event StampClaimed(address indexed user, uint256 indexed stampId, uint256 pointsAwarded, address indexed referrer);

    constructor(string memory uri_) ERC1155(uri_) Ownable(msg.sender) {}

    function claim(address ref) external whenNotPaused {
        address user = msg.sender;
        uint256 points = pointsPerClaim;
        if (ref != address(0) && referrer[user] == address(0)) {
            referrer[user] = ref;
            rewardPoints[ref] += referralReward;
            points += referralReward;
        }
        stampCount[user]++;
        rewardPoints[user] += points;
        totalClaims++;
        _mint(user, STAMP_ID, 1, "");
        emit StampClaimed(user, STAMP_ID, points, referrer[user]);
    }

    function stats(address user) external view returns (uint256 stamps, uint256 points, address ref, uint256 claims) {
        return (stampCount[user], rewardPoints[user], referrer[user], totalClaims);
    }

    function setURI(string calldata newuri) external onlyOwner {
        _setURI(newuri);
    }

    function setPaused(bool paused) external onlyOwner {
        paused ? _pause() : _unpause();
    }

    function setPoints(uint256 claimPoints, uint256 refPoints) external onlyOwner {
        pointsPerClaim = claimPoints;
        referralReward = refPoints;
    }
}
