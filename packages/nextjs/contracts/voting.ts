/**
 * Адрес контракта Voting.
 * После `yarn deploy` адрес печатается в консоли и сохраняется в
 * packages/hardhat/deployments/<network>/Voting.json.
 * Для локальной сети Hardhat первый задеплоенный контракт получает
 * адрес 0x5FbDB2315678afecb367f032d93F642f64180aa3.
 * При необходимости адрес можно переопределить переменной окружения
 * NEXT_PUBLIC_VOTING_ADDRESS.
 */
export const VOTING_ADDRESS = (process.env.NEXT_PUBLIC_VOTING_ADDRESS ??
  "0x5FbDB2315678afecb367f032d93F642f64180aa3") as `0x${string}`;

export const votingAbi = [
  {
    type: "function",
    name: "topic",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "string" }],
  },
  {
    type: "function",
    name: "owner",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
  },
  {
    type: "function",
    name: "votingOpen",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    type: "function",
    name: "forVotes",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "againstVotes",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "hasVoted",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    type: "function",
    name: "getResults",
    stateMutability: "view",
    inputs: [],
    outputs: [
      { name: "votesFor", type: "uint256" },
      { name: "votesAgainst", type: "uint256" },
      { name: "isOpen", type: "bool" },
    ],
  },
  {
    type: "function",
    name: "getStatus",
    stateMutability: "view",
    inputs: [{ name: "voter", type: "address" }],
    outputs: [
      { name: "alreadyVoted", type: "bool" },
      { name: "isOpen", type: "bool" },
    ],
  },
  {
    type: "function",
    name: "vote",
    stateMutability: "nonpayable",
    inputs: [{ name: "support", type: "bool" }],
    outputs: [],
  },
  {
    type: "function",
    name: "setVotingOpen",
    stateMutability: "nonpayable",
    inputs: [{ name: "open", type: "bool" }],
    outputs: [],
  },
  {
    type: "event",
    name: "Voted",
    inputs: [
      { name: "voter", type: "address", indexed: true },
      { name: "support", type: "bool", indexed: false },
      { name: "forVotes", type: "uint256", indexed: false },
      { name: "againstVotes", type: "uint256", indexed: false },
    ],
  },
] as const;
