import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers.js";
import { expect } from "chai";
import hre from "hardhat";

describe("ERC20Token", function () {
  // Setup fixture function
  async function deployERC20TokenFixture() {
    const tokenName = "DLTAfrica Token";
    const tokenSymbol = "DLT";

    // get accounts from ethers
    const [owner, account1, account2, account3] = await hre.ethers.getSigners();

    const ERC20Token = await hre.ethers.getContractFactory("ERC20Token");
    const erc20token = await ERC20Token.deploy(tokenName, tokenSymbol);

    return {
      tokenName,
      tokenSymbol,
      erc20token,
      owner,
      account1,
      account2,
      account3,
    };
  }

  describe("Deployment Test", function () {
    it("Should set the right token name and symbol", async function () {
      const { tokenName, tokenSymbol, erc20token } = await loadFixture(
        deployERC20TokenFixture
      );

      expect(await erc20token.name()).to.equal(tokenName);
      expect(await erc20token.symbol()).to.equal(tokenSymbol);
    });

    it("Should assign owner at deployment", async function () {
      const { erc20token, owner } = await loadFixture(deployERC20TokenFixture);

      expect(await erc20token.owner()).to.equal(owner.address);
    });

    it("Should update total supply after deployment", async function () {
      const { erc20token } = await loadFixture(deployERC20TokenFixture);

      expect(await erc20token.totalSupply()).to.be.greaterThan(0);
    });

    it("Owner should have the total supply after deployment", async function () {
      const { erc20token, owner } = await loadFixture(deployERC20TokenFixture);

      const totalSupply = await erc20token.totalSupply();
      const ownerBal = await erc20token.balanceOf(owner.address);

      expect(ownerBal).to.equal(totalSupply);
    });
  });

  describe("Transfer Tests", function () {
    it("Should revert if sender is address zero", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );
      const zeroAddr = hre.ethers.ZeroAddress;

      await hre.network.provider.request({
        method: "hardhat_impersonateAccount",
        params: [zeroAddr],
      });

      await owner.sendTransaction({
        to: zeroAddr,
        value: hre.ethers.parseEther("1.0"),
      });

      const zeroSigner = await hre.ethers.getSigner(zeroAddr);

      await expect(
        erc20token.connect(zeroSigner).transfer(account1.address, 100)
      ).to.be.revertedWith("Invalid sender address");
    });

    it("Should revert if recipient is address zero", async function () {
      const { erc20token, owner } = await loadFixture(deployERC20TokenFixture);
      const zeroAddr = hre.ethers.ZeroAddress;

      await expect(
        erc20token.connect(owner).transfer(zeroAddr, 100)
      ).to.be.revertedWith("Invalid recipient address");
    });

    it("Should revert if amount zero or less", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );

      await expect(
        erc20token.connect(owner).transfer(account1.address, 0)
      ).to.be.revertedWith("Amount must be greater than zero");
    });

    it("Should revert if sender has insufficient balance", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );
      const amount = hre.ethers.parseUnits("10000000", 18); // 10 million

      await expect(
        erc20token.connect(owner).transfer(account1.address, amount)
      ).to.be.revertedWith("Insufficient balance");
    });

    it("Should transfer tokens successfully", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );

      const initialBalancOfAccount1 = await erc20token.balanceOf(
        account1.address
      );
      const initialbalanceOfOwner = await erc20token.balanceOf(owner.address);

      const amountToTransfer = hre.ethers.parseUnits("100", 18); //100 tokens

      const tx = await erc20token
        .connect(owner)
        .transfer(account1.address, amountToTransfer);

      const account1BalanceAfterTransfer = await erc20token.balanceOf(
        account1.address
      );
      const ownerBalanceAfterTransfer = await erc20token.balanceOf(
        owner.address
      );

      expect(account1BalanceAfterTransfer).to.be.greaterThan(
        initialBalancOfAccount1
      );
      expect(ownerBalanceAfterTransfer).to.be.lessThan(initialbalanceOfOwner);
      expect(account1BalanceAfterTransfer).to.equal(
        initialBalancOfAccount1 + amountToTransfer
      );
    });

    it("Should emit Transfer event on successful transfer", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );
      const amountToTransfer = hre.ethers.parseUnits("100", 18);

      await expect(
        erc20token.connect(owner).transfer(account1.address, amountToTransfer)
      )
        .to.emit(erc20token, "Transfer")
        .withArgs(owner.address, account1.address, amountToTransfer);
    });
  });

  describe( "Approve Test", function () {

     it("Should revert if sender is address zero", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );
      const zeroAddr = hre.ethers.ZeroAddress;

      await hre.network.provider.request({
        method: "hardhat_impersonateAccount",
        params: [zeroAddr],
      });

      await owner.sendTransaction({
        to: zeroAddr,
        value: hre.ethers.parseEther("1.0"),
      });

      const zeroSigner = await hre.ethers.getSigner(zeroAddr);

      await expect(
        erc20token.connect(zeroSigner).approve(account1.address, 100)
      ).to.be.revertedWith("Invalid sender address");
    });

    it("should revert if the spender is address zero", async function () {
      const { erc20token, owner } = await loadFixture(deployERC20TokenFixture);
      const zeroAddr = hre.ethers.ZeroAddress;
      await expect(
        erc20token.connect(owner).approve(zeroAddr, 100)
      ).to.be.revertedWith("Invalid spender address");
    });

    // it("should revert if owner balance is insufficient", async function () {
    //   const { erc20token, owner, account1 } = await loadFixture(
    //     deployERC20TokenFixture
    //   );
    //   const amount = hre.ethers.parseUnits("10000000", 18); 

    //   await expect(
    //     erc20token.connect(owner).approve(account1.address, amount)
    //   ).to.be.revertedWith("Insufficient balance for approval");
    // });

    // approve did not check for owner balance in standard ERC20

    it("should revert if the amount is less than zero", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );  
      await expect(
        erc20token.connect(owner).approve(account1.address, 0)
      ).to.be.revertedWith("Amount must be greater than zero");
    });

    it("should set allowance correctly for valid sender and recipient", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );
      const amount = hre.ethers.parseUnits("100", 18);    
      await erc20token.connect(owner).approve(account1.address, amount);
      const allowance = await erc20token.allowance(
        owner.address,
        account1.address
      );
      expect(allowance).to.equal(amount);
    });

    it("should emit Approval event on successful approval", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );
      const amount = hre.ethers.parseUnits("100", 18);

      await expect(erc20token.connect(owner).approve(account1.address, amount))
        .to.emit(erc20token, "Approval")
        .withArgs(owner.address, account1.address, amount);
    });  
});

describe("Allowance Tests", function () {
    it("should return zero allowance if no approval was made", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );
      const allowance = await erc20token.allowance(
        owner.address,
        account1.address
      );
      expect(allowance).to.equal(0);
    });

    it("should return correct allowance after approval", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );
      const amount = hre.ethers.parseUnits("200", 18);
      await erc20token.connect(owner).approve(account1.address, amount);
      const allowance = await erc20token.allowance(
        owner.address,
        account1.address
      );
      expect(allowance).to.equal(amount);
    });
  });

  describe("TransferFrom Tests", function () {
    it("Should revert if sender is address zero", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );
      const zeroAddr = hre.ethers.ZeroAddress;

      await hre.network.provider.request({
        method: "hardhat_impersonateAccount",
        params: [zeroAddr],
      });

      await owner.sendTransaction({
        to: zeroAddr,
        value: hre.ethers.parseEther("1.0"),
      });

      const zeroSigner = await hre.ethers.getSigner(zeroAddr);

      await expect(
        erc20token.connect(zeroSigner).transferFrom( account1.address, owner.address, 100)
      ).to.be.revertedWith("Invalid caller address");
    });

    it("Should revert if from address is address zero", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );
      const zeroAddr = hre.ethers.ZeroAddress;
      await expect(
        erc20token.connect(owner).transferFrom(zeroAddr, account1.address, 100)
      ).to.be.revertedWith("Invalid owner address");
    });

    it("Should revert if to address is address zero", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );
      const zeroAddr = hre.ethers.ZeroAddress;
      await expect(
        erc20token.connect(owner).transferFrom(account1.address, zeroAddr, 100)
      ).to.be.revertedWith("Invalid recipient address");
    });

    it("should revert if amount is less than zero", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );  
      await expect(
        erc20token.connect(owner).transferFrom(account1.address, owner.address, 0)
      ).to.be.revertedWith("Amount must be greater than zero");
    });

    it("should revert if balance of from address is insufficient", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );  
      const amount = hre.ethers.parseUnits("1000", 18); 
      await expect(
        erc20token.connect(owner).transferFrom(account1.address, owner.address, amount)
      ).to.be.revertedWith("Insufficient balance");
    });

    it("should revert if allowance is exceeded", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );  
      const approveAmount = hre.ethers.parseUnits("100", 18); 
      const transferAmount = hre.ethers.parseUnits("200", 18);    
      await erc20token.connect(owner).approve(account1.address, approveAmount);

      await expect(
        erc20token.connect(account1).transferFrom(owner.address, account1.address, transferAmount)
      ).to.be.revertedWith("Allowance exceeded");
    });

    it("should transfer tokens successfully within allowance", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );  
      const approveAmount = hre.ethers.parseUnits("500", 18); 
      const transferAmount = hre.ethers.parseUnits("200", 18);
      await erc20token.connect(owner).approve(account1.address, approveAmount);

      const initialBalanceOfAccount1 = await erc20token.balanceOf(account1.address);
      const initialBalanceOfOwner = await erc20token.balanceOf(owner.address);  
      await erc20token.connect(account1).transferFrom(owner.address, account1.address, transferAmount);

      const finalBalanceOfAccount1 = await erc20token.balanceOf(account1.address);
      const finalBalanceOfOwner = await erc20token.balanceOf(owner.address);  

      expect(finalBalanceOfAccount1).to.equal(initialBalanceOfAccount1 + transferAmount);
      expect(finalBalanceOfOwner).to.equal(initialBalanceOfOwner - transferAmount);
    });

    it("should emit Transfer event on successful transferFrom", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );  
      const approveAmount = hre.ethers.parseUnits("300", 18); 
      const transferAmount = hre.ethers.parseUnits("100", 18);

      await erc20token.connect(owner).approve(account1.address, approveAmount);
      
      await expect(
        erc20token.connect(account1).transferFrom(owner.address, account1.address, transferAmount)
      )
        .to.emit(erc20token, "Transfer")
        .withArgs(owner.address, account1.address, transferAmount);
    });
  });

  describe("Mint Tests", function () {
    it("Should revert if caller is not owner", async function () {
      const { erc20token, account1 } = await loadFixture(
        deployERC20TokenFixture
      );  
      const amountMint = hre.ethers.parseEther("1000"); 
      await expect(
        erc20token.connect(account1).mint(account1.address, amountMint)
      ).to.be.revertedWith("Only owner can mint token");
    });

    it("should revert if recipient is address zero", async function () {
      const { erc20token, owner } = await loadFixture(
        deployERC20TokenFixture
      );  
      const zeroAddr = hre.ethers.ZeroAddress;
      const amountMint = hre.ethers.parseEther("1000"); 
      await expect(
        erc20token.connect(owner).mint(zeroAddr, amountMint)
      ).to.be.revertedWith("Invalid recipient address");
    });

    it("should revert if amount is less than zero", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );  
      await expect(
        erc20token.connect(owner).mint(account1.address, 0)
      ).to.be.revertedWith("Amount must be greater than zero");
    });

    it("should mint tokens successfully by owner", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );  
      const amountMint = hre.ethers.parseEther("1000");

      const initialBalanceOfAccount1 = await erc20token.balanceOf(account1.address);  
      const initialTotalSupply = await erc20token.totalSupply();  

      await erc20token.connect(owner).mint(account1.address, amountMint);  

      const finalBalanceOfAccount1 = await erc20token.balanceOf(account1.address);  
      const finalTotalSupply = await erc20token.totalSupply();  

      expect(finalBalanceOfAccount1).to.equal(initialBalanceOfAccount1 + amountMint);
      expect(finalTotalSupply).to.equal(initialTotalSupply + amountMint);
    });

    it("should emit Transfer event on successful mint", async function () {
      const { erc20token, owner, account1 } = await loadFixture(
        deployERC20TokenFixture
      );  
      const amountMint = hre.ethers.parseEther("500");  
      await expect(
        erc20token.connect(owner).mint(account1.address, amountMint)
      )
        .to.emit(erc20token, "Transfer")
        .withArgs(hre.ethers.ZeroAddress, account1.address, amountMint);
    });
  });

  describe("Burn Tests", function () {
    it("should revert if amount is zero or less", async function () {
      const { erc20token, owner } = await loadFixture(
        deployERC20TokenFixture
      );  
      await expect(
        erc20token.connect(owner).burn(0)
      ).to.be.revertedWith("Amount must be greater than zero");
    });

    it("it should revert if balance is insufficient", async function () {
      const { erc20token, owner } = await loadFixture(
        deployERC20TokenFixture
      );  
      const burnAmount = hre.ethers.parseEther("1000000000"); 
      await expect(
        erc20token.connect(owner).burn(burnAmount)
      ).to.be.revertedWith("Insufficient balance");
    });

    it("should burn token successfully", async function () {
      const { erc20token, owner } = await loadFixture(
        deployERC20TokenFixture
      );  
      const burnAmount = hre.ethers.parseEther("1000"); 

      const initialBalanceOfOwner = await erc20token.balanceOf(owner.address);  
      const initialTotalSupply = await erc20token.totalSupply(); 

      await erc20token.connect(owner).burn(burnAmount);  

      const finalBalanceOfOwner = await erc20token.balanceOf(owner.address);  
      const finalTotalSupply = await erc20token.totalSupply();  

      expect(finalBalanceOfOwner).to.equal(initialBalanceOfOwner - burnAmount);
      expect(finalTotalSupply).to.equal(initialTotalSupply - burnAmount);
    });

    it("should emit Transfer event on successful burn", async function () {
      const { erc20token, owner } = await loadFixture(
        deployERC20TokenFixture
      );  
      const burnAmount = hre.ethers.parseEther("500");
      await expect(
        erc20token.connect(owner).burn(burnAmount)
      )
        .to.emit(erc20token, "Transfer")
        .withArgs(owner.address, hre.ethers.ZeroAddress, burnAmount);
    });
  });

});

