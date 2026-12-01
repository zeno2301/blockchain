"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAccount, useReadContract } from "wagmi";
import { VOTING_ADDRESS, votingAbi } from "../contracts/voting";

/**
 * Страница чтения данных: тема голосования, результаты и статус текущего адреса.
 */
export default function ResultsPage() {
  const [mounted, setMounted] = useState(false);
  const { address } = useAccount();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Адрес учитывается только после гидратации: на сервере кошелька нет,
  // иначе разметка сервера и клиента расходится (ошибка гидратации React).
  const activeAddress = mounted ? address : undefined;

  const topic = useReadContract({
    address: VOTING_ADDRESS,
    abi: votingAbi,
    functionName: "topic",
  });

  const results = useReadContract({
    address: VOTING_ADDRESS,
    abi: votingAbi,
    functionName: "getResults",
    query: { refetchInterval: 3000 },
  });

  const status = useReadContract({
    address: VOTING_ADDRESS,
    abi: votingAbi,
    functionName: "getStatus",
    args: address ? ([address] as const) : undefined,
    query: { enabled: Boolean(address), refetchInterval: 3000 },
  });

  const [forVotes, againstVotes, votingOpen] = results.data ?? ([0n, 0n, false] as const);
  const [hasVoted] = status.data ?? ([false, false] as const);

  return (
    <section className="card">
      <h1 className="title">Результаты голосования</h1>
      <p className="subtitle">Данные читаются напрямую из смарт-контракта Voting.</p>

      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <div className="stat-label">Тема</div>
          <div style={{ marginTop: 6, fontSize: 16 }}>{topic.data ?? "—"}</div>
        </div>
        <button className="ghost" onClick={() => results.refetch()}>
          Обновить
        </button>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="stat-label">За</div>
          <div className="stat-value">{String(forVotes)}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Против</div>
          <div className="stat-value">{String(againstVotes)}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Приём голосов</div>
          <div className="stat-value" style={{ fontSize: 20 }}>
            {votingOpen ? "открыт" : "закрыт"}
          </div>
        </div>
      </div>

      <div className="status">
        {!activeAddress && "Кошелёк не подключён — подключите MetaMask, чтобы увидеть свой статус."}
        {activeAddress && hasVoted && "Вы уже проголосовали. Повторное голосование заблокировано контрактом."}
        {activeAddress && !hasVoted && "Вы ещё не голосовали — можно отдать один голос."}
      </div>

      <p className="muted" style={{ marginTop: 16 }}>
        Адрес контракта: <span className="mono">{VOTING_ADDRESS}</span>
      </p>

      <p style={{ marginTop: 16 }}>
        <Link href="/vote" style={{ color: "#4c8dff", fontWeight: 600 }}>
          Перейти к голосованию →
        </Link>
      </p>
    </section>
  );
}
