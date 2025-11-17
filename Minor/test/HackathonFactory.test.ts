import { expect } from "chai";
import { ethers } from "hardhat";
import { HackathonFactory } from "../typechain-types";
import { Hackathon } from "../typechain-types";

describe("HackathonFactory", function () {
  let factory: HackathonFactory;
  let owner: any;
  let organizer: any;
  let addr1: any;

  beforeEach(async function () {
    [owner, organizer, addr1] = await ethers.getSigners();

    const HackathonFactory = await ethers.getContractFactory("HackathonFactory");
    factory = await HackathonFactory.deploy();
    await factory.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should deploy factory successfully", async function () {
      expect(await factory.getAddress()).to.be.properAddress;
    });

    it("Should start with zero hackathons", async function () {
      expect(await factory.getHackathonCount()).to.equal(0);
      const allHackathons = await factory.getAllHackathons();
      expect(allHackathons.length).to.equal(0);
    });
  });

  describe("createHackathon", function () {
    const metadataCID = "ipfs://QmTestMetadataCID";
    let registrationEnd: number;
    let submissionEnd: number;
    let judgingEnd: number;
    let prizes: bigint[];

    beforeEach(async function () {
      const now = Math.floor(Date.now() / 1000);
      registrationEnd = now + 7 * 24 * 60 * 60; // 7 days
      submissionEnd = registrationEnd + 3 * 24 * 60 * 60; // 10 days total
      judgingEnd = submissionEnd + 7 * 24 * 60 * 60; // 17 days total
      prizes = [ethers.parseEther("1.0"), ethers.parseEther("0.5")];
    });

    it("Should create a hackathon and emit event", async function () {
      const tx = await factory.createHackathon(
        metadataCID,
        organizer.address,
        registrationEnd,
        submissionEnd,
        judgingEnd,
        prizes
      );

      const receipt = await tx.wait();
      const event = receipt?.logs.find(
        (log: any) => log.fragment?.name === "HackathonCreated"
      );

      expect(event).to.not.be.undefined;

      const hackathons = await factory.getAllHackathons();
      expect(hackathons.length).to.equal(1);
      expect(hackathons[0]).to.be.properAddress;
    });

    it("Should return hackathon address", async function () {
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

      // Verify it's a valid Hackathon contract
      const Hackathon = await ethers.getContractFactory("Hackathon");
      const hackathon = Hackathon.attach(hackathonAddress) as Hackathon;
      
      expect(await hackathon.metadataCID()).to.equal(metadataCID);
      expect(await hackathon.organizer()).to.equal(organizer.address);
    });

    it("Should revert with invalid metadata CID", async function () {
      await expect(
        factory.createHackathon(
          "",
          organizer.address,
          registrationEnd,
          submissionEnd,
          judgingEnd,
          prizes
        )
      ).to.be.revertedWith("Invalid metadata CID");
    });

    it("Should revert with zero organizer address", async function () {
      await expect(
        factory.createHackathon(
          metadataCID,
          ethers.ZeroAddress,
          registrationEnd,
          submissionEnd,
          judgingEnd,
          prizes
        )
      ).to.be.revertedWith("Invalid organizer");
    });

    it("Should revert with empty prizes array", async function () {
      await expect(
        factory.createHackathon(
          metadataCID,
          organizer.address,
          registrationEnd,
          submissionEnd,
          judgingEnd,
          []
        )
      ).to.be.revertedWith("Must have at least one prize");
    });

    it("Should create multiple hackathons", async function () {
      await factory.createHackathon(
        metadataCID,
        organizer.address,
        registrationEnd,
        submissionEnd,
        judgingEnd,
        prizes
      );

      await factory.createHackathon(
        "ipfs://QmAnotherCID",
        addr1.address,
        registrationEnd,
        submissionEnd,
        judgingEnd,
        prizes
      );

      const hackathons = await factory.getAllHackathons();
      expect(hackathons.length).to.equal(2);
    });
  });
});

