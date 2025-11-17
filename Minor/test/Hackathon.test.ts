import { expect } from "chai";
import { ethers } from "hardhat";
import { Hackathon } from "../typechain-types";
import { HackathonFactory } from "../typechain-types";
import { time } from "@nomicfoundation/hardhat-network-helpers";

describe("Hackathon", function () {
  let factory: HackathonFactory;
  let hackathon: Hackathon;
  let organizer: any;
  let participant1: any;
  let participant2: any;
  let addr1: any;

  const metadataCID = "ipfs://QmTestMetadataCID";
  let registrationEnd: number;
  let submissionEnd: number;
  let judgingEnd: number;
  let prizes: bigint[];

  beforeEach(async function () {
    [organizer, participant1, participant2, addr1] = await ethers.getSigners();

    const now = Math.floor(Date.now() / 1000);
    registrationEnd = now + 7 * 24 * 60 * 60; // 7 days
    submissionEnd = registrationEnd + 3 * 24 * 60 * 60; // 10 days total
    judgingEnd = submissionEnd + 7 * 24 * 60 * 60; // 17 days total
    prizes = [ethers.parseEther("1.0"), ethers.parseEther("0.5"), ethers.parseEther("0.25")];

    // Deploy factory and create hackathon
    const HackathonFactory = await ethers.getContractFactory("HackathonFactory");
    factory = await HackathonFactory.deploy();
    await factory.waitForDeployment();

    const tx = await factory.createHackathon(
      metadataCID,
      organizer.address,
      registrationEnd,
      submissionEnd,
      judgingEnd,
      prizes
    );

    const receipt = await tx.wait();
    const hackathons = await factory.getAllHackathons();
    const hackathonAddress = hackathons[0];

    const Hackathon = await ethers.getContractFactory("Hackathon");
    hackathon = Hackathon.attach(hackathonAddress) as Hackathon;
  });

  describe("Deployment", function () {
    it("Should set correct initial values", async function () {
      expect(await hackathon.metadataCID()).to.equal(metadataCID);
      expect(await hackathon.organizer()).to.equal(organizer.address);
      expect(await hackathon.registrationEnd()).to.equal(registrationEnd);
      expect(await hackathon.submissionEnd()).to.equal(submissionEnd);
      expect(await hackathon.judgingEnd()).to.equal(judgingEnd);
    });

    it("Should have correct prize amounts", async function () {
      const storedPrizes = await hackathon.prizes(0);
      expect(storedPrizes).to.equal(prizes[0]);
    });
  });

  describe("Registration", function () {
    it("Should allow registration during registration period", async function () {
      await expect(hackathon.connect(participant1).register())
        .to.emit(hackathon, "ParticipantRegistered")
        .withArgs(participant1.address, await time.latest());

      expect(await hackathon.isParticipant(participant1.address)).to.be.true;
      
      const participants = await hackathon.getParticipants();
      expect(participants.length).to.equal(1);
      expect(participants[0]).to.equal(participant1.address);
    });

    it("Should prevent duplicate registration", async function () {
      await hackathon.connect(participant1).register();
      
      await expect(
        hackathon.connect(participant1).register()
      ).to.be.revertedWith("Already registered");
    });

    it("Should allow multiple participants to register", async function () {
      await hackathon.connect(participant1).register();
      await hackathon.connect(participant2).register();

      const participants = await hackathon.getParticipants();
      expect(participants.length).to.equal(2);
    });

    it("Should revert registration after registration period", async function () {
      await time.increaseTo(registrationEnd + 1);

      await expect(
        hackathon.connect(participant1).register()
      ).to.be.revertedWith("Registration period ended");
    });
  });

  describe("Submissions", function () {
    const submissionCID = "ipfs://QmSubmissionCID";

    beforeEach(async function () {
      await hackathon.connect(participant1).register();
    });

    it("Should allow submission during submission period", async function () {
      await expect(
        hackathon.connect(participant1).submitProject(submissionCID)
      )
        .to.emit(hackathon, "ProjectSubmitted")
        .withArgs(participant1.address, submissionCID, await time.latest());

      expect(await hackathon.hasSubmitted(participant1.address)).to.be.true;
      
      const submissions = await hackathon.getSubmissions();
      expect(submissions.length).to.equal(1);
      expect(submissions[0].submitter).to.equal(participant1.address);
      expect(submissions[0].submissionCID).to.equal(submissionCID);
    });

    it("Should prevent submission without registration", async function () {
      await expect(
        hackathon.connect(addr1).submitProject(submissionCID)
      ).to.be.revertedWith("Not registered");
    });

    it("Should prevent duplicate submission", async function () {
      await hackathon.connect(participant1).submitProject(submissionCID);
      
      await expect(
        hackathon.connect(participant1).submitProject("ipfs://QmAnotherCID")
      ).to.be.revertedWith("Already submitted");
    });

    it("Should revert submission after submission period", async function () {
      await time.increaseTo(submissionEnd + 1);

      await expect(
        hackathon.connect(participant1).submitProject(submissionCID)
      ).to.be.revertedWith("Submission period ended");
    });

    it("Should revert with empty CID", async function () {
      await expect(
        hackathon.connect(participant1).submitProject("")
      ).to.be.revertedWith("Invalid CID");
    });

    it("Should allow multiple participants to submit", async function () {
      await hackathon.connect(participant2).register();
      
      await hackathon.connect(participant1).submitProject(submissionCID);
      await hackathon.connect(participant2).submitProject("ipfs://QmAnotherCID");

      const submissions = await hackathon.getSubmissions();
      expect(submissions.length).to.equal(2);
    });
  });

  describe("Prize Distribution", function () {
    beforeEach(async function () {
      // Fund contract with ETH for prizes
      await organizer.sendTransaction({
        to: await hackathon.getAddress(),
        value: ethers.parseEther("2.0"),
      });
    });

    it("Should distribute prizes after judging ends", async function () {
      await time.increaseTo(judgingEnd + 1);

      const winners = [participant1.address, participant2.address, addr1.address];
      const initialBalance1 = await ethers.provider.getBalance(participant1.address);
      const initialBalance2 = await ethers.provider.getBalance(participant2.address);

      await expect(
        hackathon.connect(organizer).distributePrizes(winners)
      )
        .to.emit(hackathon, "PrizesDistributed")
        .withArgs(winners, prizes);

      const finalBalance1 = await ethers.provider.getBalance(participant1.address);
      const finalBalance2 = await ethers.provider.getBalance(participant2.address);

      expect(finalBalance1 - initialBalance1).to.equal(prizes[0]);
      expect(finalBalance2 - initialBalance2).to.equal(prizes[1]);
    });

    it("Should revert if not organizer", async function () {
      await time.increaseTo(judgingEnd + 1);
      const winners = [participant1.address, participant2.address, addr1.address];

      await expect(
        hackathon.connect(participant1).distributePrizes(winners)
      ).to.be.revertedWithCustomError(hackathon, "OwnableUnauthorizedAccount");
    });

    it("Should revert if judging not ended", async function () {
      const winners = [participant1.address, participant2.address, addr1.address];

      await expect(
        hackathon.connect(organizer).distributePrizes(winners)
      ).to.be.revertedWith("Judging not ended");
    });

    it("Should revert if winners count doesn't match prizes count", async function () {
      await time.increaseTo(judgingEnd + 1);
      const winners = [participant1.address]; // Only 1 winner, but 3 prizes

      await expect(
        hackathon.connect(organizer).distributePrizes(winners)
      ).to.be.revertedWith("Winners count must match prizes count");
    });
  });

  describe("View Functions", function () {
    it("Should return correct hackathon info", async function () {
      const info = await hackathon.getHackathonInfo();
      
      expect(info._metadataCID).to.equal(metadataCID);
      expect(info._organizer).to.equal(organizer.address);
      expect(info._participantCount).to.equal(0);
      expect(info._submissionCount).to.equal(0);
    });
  });
});

