/**
 * Test script to call Hackathon contract on local node
 * Usage: hardhat run scripts/test-hackathon.js --network localhost <contract-address>
 * Or: npm run hardhat:test:contract <contract-address>
 */

const hre = require("hardhat");

async function main() {
  // Get address from environment variable or use default
  const contractAddress = process.env.CONTRACT_ADDRESS || "0xa16E02E87b7454126E5E10d957A927A7F5B5d2be";
  
  console.log("=== Testing Hackathon Contract ===");
  console.log("Contract Address:", contractAddress);
  console.log("Network: localhost");
  console.log("");

  try {
    // Get the contract
    const Hackathon = await hre.ethers.getContractAt("Hackathon", contractAddress);

    console.log("✅ Contract instance created");

    // Check if contract exists
    const code = await hre.ethers.provider.getCode(contractAddress);
    if (code === "0x") {
      console.error("❌ No contract code found at address");
      process.exit(1);
    }
    console.log("✅ Contract code found");

    // Call getHackathonInfo
    console.log("\nCalling getHackathonInfo()...");
    const info = await Hackathon.getHackathonInfo();
    
    console.log("\n✅ Contract call successful!");
    console.log("\nHackathon Info:");
    console.log("  Metadata CID:", info[0]);
    console.log("  Organizer:", info[1]);
    console.log("  Registration End:", new Date(Number(info[2]) * 1000).toLocaleString());
    console.log("  Submission End:", new Date(Number(info[3]) * 1000).toLocaleString());
    console.log("  Judging End:", new Date(Number(info[4]) * 1000).toLocaleString());
    console.log("  Prizes:", info[5].map((p, i) => `Rank ${i + 1}: ${hre.ethers.formatEther(p)} ETH`).join(", "));
    console.log("  Participant Count:", info[6].toString());
    console.log("  Submission Count:", info[7].toString());

    // Call getParticipants
    console.log("\nCalling getParticipants()...");
    const participants = await Hackathon.getParticipants();
    console.log("  Participants:", participants.length);
    if (participants.length > 0) {
      participants.forEach((addr, i) => console.log(`    ${i + 1}. ${addr}`));
    }

    // Call getSubmissions
    console.log("\nCalling getSubmissions()...");
    const submissions = await Hackathon.getSubmissions();
    console.log("  Submissions:", submissions.length);
    if (submissions.length > 0) {
      submissions.forEach((sub, i) => {
        console.log(`    ${i + 1}. Submitter: ${sub.submitter}`);
        console.log(`       CID: ${sub.submissionCID}`);
        console.log(`       Timestamp: ${new Date(Number(sub.timestamp) * 1000).toLocaleString()}`);
      });
    }

    console.log("\n✅ All contract calls successful!");

  } catch (error) {
    console.error("\n❌ Error calling contract:");
    console.error("  Message:", error.message);
    if (error.data) {
      console.error("  Data:", error.data);
    }
    if (error.reason) {
      console.error("  Reason:", error.reason);
    }
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

