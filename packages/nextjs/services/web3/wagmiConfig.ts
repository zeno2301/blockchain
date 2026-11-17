import { createConfig, http } from "wagmi";
import { hardhat } from "wagmi/chains";
import { injected } from "wagmi/connectors";

/**
 * Конфигурация wagmi: локальная сеть Hardhat (chainId 31337)
 * и подключение через расширение MetaMask (injected provider).
 */
export const wagmiConfig = createConfig({
  chains: [hardhat],
  connectors: [injected()],
  transports: {
    [hardhat.id]: http("http://127.0.0.1:8545"),
  },
  ssr: false,
});
