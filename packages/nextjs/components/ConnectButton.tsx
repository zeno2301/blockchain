"use client";

import { useEffect, useState } from "react";
import { useAccount, useConnect, useDisconnect } from "wagmi";

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Кнопка авторизации кошелька: подключение MetaMask через injected provider,
 * отображение адреса и отключение.
 */
export function ConnectButton() {
  const [mounted, setMounted] = useState(false);
  const { address, isConnected } = useAccount();
  const { connectors, connect, isPending, error } = useConnect();
  const { disconnect } = useDisconnect();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <span className="muted">Загрузка кошелька…</span>;
  }

  if (isConnected && address) {
    return (
      <div className="row">
        <span className="mono">{shortenAddress(address)}</span>
        <button className="ghost" onClick={() => disconnect()}>
          Отключить
        </button>
      </div>
    );
  }

  return (
    <div>
      <button
        disabled={isPending || connectors.length === 0}
        onClick={() => connectors[0] && connect({ connector: connectors[0] })}
      >
        {isPending ? "Подключение…" : "Подключить MetaMask"}
      </button>
      {error && (
        <div className="muted" style={{ marginTop: 6 }}>
          {error.message}
        </div>
      )}
    </div>
  );
}
