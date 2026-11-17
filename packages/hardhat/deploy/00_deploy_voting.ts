import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";

const DEFAULT_TOPIC = "Стоит ли перенести экзамен на следующую неделю?";

/**
 * Деплоит контракт Voting с темой голосования.
 * Тему можно переопределить переменной окружения VOTING_TOPIC.
 */
const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  const topic = process.env.VOTING_TOPIC ?? DEFAULT_TOPIC;

  const voting = await deploy("Voting", {
    from: deployer,
    args: [topic],
    log: true,
    autoMine: true,
  });

  console.log("Voting задеплоен по адресу:", voting.address);
  console.log("Тема голосования:", topic);
};

export default func;
func.tags = ["Voting"];
