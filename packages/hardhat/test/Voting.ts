import { expect } from "chai";
import { ethers } from "hardhat";

const TOPIC = "Стоит ли перенести экзамен на следующую неделю?";

async function deployVoting() {
  const [owner, alice, bob] = await ethers.getSigners();
  const voting = await ethers.deployContract("Voting", [TOPIC]);
  await voting.waitForDeployment();

  return { voting, owner, alice, bob };
}

describe("Voting", function () {
  it("учитывает голос и увеличивает счётчик (тест write-функции)", async function () {
    const { voting, alice } = await deployVoting();

    expect(await voting.forVotes()).to.equal(0n);
    expect(await voting.againstVotes()).to.equal(0n);

    await voting.connect(alice).vote(true);

    expect(await voting.forVotes()).to.equal(1n);
    expect(await voting.againstVotes()).to.equal(0n);
    expect(await voting.hasVoted(alice.address)).to.equal(true);
  });

  it("эмитит событие Voted с корректными аргументами (тест события)", async function () {
    const { voting, alice } = await deployVoting();

    await expect(voting.connect(alice).vote(false))
      .to.emit(voting, "Voted")
      .withArgs(alice.address, false, 0n, 1n);
  });

  it("запрещает повторное голосование (тест проверки require)", async function () {
    const { voting, alice } = await deployVoting();

    await voting.connect(alice).vote(true);

    await expect(voting.connect(alice).vote(false)).to.be.revertedWith("Voting: already voted");
  });
});
