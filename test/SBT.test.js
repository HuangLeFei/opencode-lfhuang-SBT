const { expect } = require("chai");
const { ethers } = require("hardhat");

/**
 * 测试合约
 * 运行命令：
 * npx hardhat test test/SBT.test.js
 */
describe("SBT Contract", function () {
  let SBT;
  let sbt;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    // 获取签名者
    [owner, addr1, addr2] = await ethers.getSigners();

    // 部署合约
    SBT = await ethers.getContractFactory("SBT");
    sbt = await SBT.deploy();
  });

  describe("Deployment", function () {
    it("Should set the right name and symbol", async function () {
      expect(await sbt.name()).to.equal("Soul Bound Token");
      expect(await sbt.symbol()).to.equal("SBT");
    });

    it("Should set the right owner", async function () {
      expect(await sbt.owner()).to.equal(owner.address);
    });
  });

  describe("Minting", function () {
    it("Should mint a new SBT successfully", async function () {
      const name = "Test SBT";
      const desc = "This is a test description";
      const img = "https://example.com/image.png";

      await expect(sbt.connect(addr1).mint(name, desc, img))
        .to.emit(sbt, "SBTMinted")
        .withArgs(addr1.address, 1, name, desc, img);

      expect(await sbt.hasSBT(addr1.address)).to.equal(true);
      expect(await sbt.balanceOf(addr1.address)).to.equal(1);

      const details = await sbt.getSBT(addr1.address);
      expect(details.name).to.equal(name);
      expect(details.description).to.equal(desc);
      expect(details.image).to.equal(img);
      expect(details.tokenId).to.equal(1);
    });

    it("Should fail if name is empty", async function () {
      await expect(
        sbt.connect(addr1).mint("", "desc", "img")
      ).to.be.revertedWith("SBT: name cannot be empty");
    });

    it("Should fail if description is empty", async function () {
      await expect(
        sbt.connect(addr1).mint("name", "", "img")
      ).to.be.revertedWith("SBT: description cannot be empty");
    });

    it("Should fail if address already has an SBT", async function () {
      await sbt.connect(addr1).mint("Name1", "Desc1", "Img1");
      await expect(
        sbt.connect(addr1).mint("Name2", "Desc2", "Img2")
      ).to.be.revertedWith("SBT: address already has SBT");
    });
  });

  describe("Burning", function () {
    beforeEach(async function () {
      await sbt.connect(addr1).mint("Test", "Desc", "Img");
    });

    it("Should allow user to burn their own SBT", async function () {
      await expect(sbt.connect(addr1).burn())
        .to.emit(sbt, "SBTBurned")
        .withArgs(addr1.address, 1);

      expect(await sbt.hasSBT(addr1.address)).to.equal(false);
      expect(await sbt.balanceOf(addr1.address)).to.equal(0);
    });

    it("Should fail if user has no SBT to burn", async function () {
      await expect(sbt.connect(addr2).burn()).to.be.revertedWith("SBT: no SBT to burn");
    });

    it("Should allow admin to burn anyone's SBT", async function () {
      await expect(sbt.connect(owner).burnByAdmin(addr1.address))
        .to.emit(sbt, "SBTBurned")
        .withArgs(addr1.address, 1);

      expect(await sbt.hasSBT(addr1.address)).to.equal(false);
    });

    it("Should fail if non-admin tries to burnByAdmin", async function () {
      const OwnableError = "OwnableUnauthorizedAccount"; // Hardhat + OpenZeppelin 5.x error style
      await expect(
        sbt.connect(addr1).burnByAdmin(addr1.address)
      ).to.be.revertedWithCustomError(sbt, OwnableError);
    });
  });

  describe("SBT Restrictions (Soul Bound)", function () {
    beforeEach(async function () {
      await sbt.connect(addr1).mint("Test", "Desc", "Img");
    });

    it("Should prevent transfers", async function () {
      await expect(
        sbt.connect(addr1).transferFrom(addr1.address, addr2.address, 1)
      ).to.be.revertedWith("SBT: soul bound tokens cannot be transferred");

      await expect(
        sbt.connect(addr1)["safeTransferFrom(address,address,uint256)"](addr1.address, addr2.address, 1)
      ).to.be.revertedWith("SBT: soul bound tokens cannot be transferred");
    });

    it("Should disable approvals", async function () {
      await expect(
        sbt.connect(addr1).approve(addr2.address, 1)
      ).to.be.revertedWith("SBT: approve is disabled for soul bound tokens");
    });

    it("Should disable setApprovalForAll", async function () {
      await expect(
        sbt.connect(addr1).setApprovalForAll(addr2.address, true)
      ).to.be.revertedWith("SBT: setApprovalForAll is disabled for soul bound tokens");
    });
  });

  describe("Metadata & URI", function () {
    it("Should return correct tokenURI", async function () {
      await sbt.connect(addr1).mint("MyName", "MyDesc", "MyImg");
      const uri = await sbt.tokenURI(1);
      expect(uri).to.contain("data:application/json;base64,");
      // Could decode base64 if needed, but simple check is usually enough for unit tests
    });

    it("totalSupply should increment correctly", async function () {
      expect(await sbt.totalSupply()).to.equal(0);
      await sbt.connect(addr1).mint("T1", "D1", "I1");
      expect(await sbt.totalSupply()).to.equal(1);
      await sbt.connect(addr2).mint("T2", "D2", "I2");
      expect(await sbt.totalSupply()).to.equal(2);
    });
  });
});
