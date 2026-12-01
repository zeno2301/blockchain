"use client";

import { useEffect, useState } from "react";
import {
  useAccount,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { VOTING_ADDRESS, votingAbi } from "../../contracts/voting";

type Action = "vote" | "toggle";

function errorText(error: { message?: string; shortMessage?: string } | null | undefined) {
  if (!error) {
    return "";
  }
  return error.shortMessage ?? error.message ?? "Неизвестная ошибка";
}

/**
 * Страница записи: вызов write-функций контракта через MetaMask
 * с отображением статуса транзакции (загрузка / успех / ошибка).
 */
export default function VotePage() {
  const [mounted, setMounted] = useState(false);
  const { address, isConnected: isWalletConnected } = useAccount();
  const [hash, setHash] = useState<`0x${string}` | undefined>(undefined);
  const [action, setAction] = useState<Action | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  const results = useReadContract({
    address: VOTING_ADDRESS,
    abi: votingAbi,
    functionName: "getResults",
    query: { refetchInterval: 3000 },
  });

  const owner = useReadContract({
    address: VOTING_ADDRESS,
    abi: votingAbi,
    functionName: "owner",
  });

  const status = useReadContract({
    address: VOTING_ADDRESS,
    abi: votingAbi,
    functionName: "getStatus",
    args: address ? ([address] as const) : undefined,
    query: { enabled: Boolean(address) },
  });

  const { writeContractAsync, isPending, error: writeError, reset } = useWriteContract();
  const {
    isLoading: isConfirming,
    isSuccess,
    error: receiptError,
  } = useWaitForTransactionReceipt({ hash });

  const [forVotes, againstVotes, votingOpen] = results.data ?? ([0n, 0n, false] as const);
  const [hasVoted] = status.data ?? ([false, false] as const);

  // Состояние кошелька учитывается только после гидратации: на сервере его нет,
  // иначе разметка сервера и клиента расходится (ошибка гидратации React).
  useEffect(() => {
    setMounted(true);
  }, []);

  const isConnected = mounted && isWalletConnected;
  const alreadyVoted = mounted && hasVoted;
  const voterAddress = mounted ? address : undefined;

  const isOwner = Boolean(
    voterAddress && owner.data && voterAddress.toLowerCase() === owner.data.toLowerCase(),
  );

  useEffect(() => {
    if (isSuccess) {
      results.refetch();
      status.refetch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuccess]);

  async function send(kind: Action, support: boolean, open: boolean) {
    reset();
    setHash(undefined);
    setSendError(null);
    setAction(kind);

    try {
      const txHash =
        kind === "vote"
          ? await writeContractAsync({
              address: VOTING_ADDRESS,
              abi: votingAbi,
              functionName: "vote",
              args: [support],
            })
          : await writeContractAsync({
              address: VOTING_ADDRESS,
              abi: votingAbi,
              functionName: "setVotingOpen",
              args: [open],
            });

      setHash(txHash);
    } catch (error) {
      // Ошибку показываем пользователю и дублируем в консоль для диагностики
      console.error("Не удалось отправить транзакцию:", error);
      setSendError(
        errorText(error as { message?: string; shortMessage?: string } | null) ||
          "Транзакция не отправлена",
      );
    }
  }

  const voteDisabled = !isConnected || !votingOpen || alreadyVoted || isPending || isConfirming;
  const toggleDisabled = !isConnected || isPending || isConfirming;
  const currentError = writeError ?? receiptError;
  const errorMessage = currentError ? errorText(currentError) : sendError;

  return (
    <>
      <section className="card">
        <h1 className="title">Голосование</h1>
        <p className="subtitle">
          Один адрес — один голос. Повторное голосование отклоняется контрактом.
        </p>

        <div className="stats" style={{ marginTop: 0, marginBottom: 20 }}>
          <div className="stat">
            <div className="stat-label">За</div>
            <div className="stat-value">{String(forVotes)}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Против</div>
            <div className="stat-value">{String(againstVotes)}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Ваш статус</div>
            <div className="stat-value" style={{ fontSize: 18 }}>
              {!isConnected ? "нет кошелька" : alreadyVoted ? "голос отдан" : "не голосовали"}
            </div>
          </div>
        </div>

        <div className="row">
          <button
            className="for"
            disabled={voteDisabled}
            onClick={() => send("vote", true, true)}
          >
            Голосовать «За»
          </button>
          <button
            className="against"
            disabled={voteDisabled}
            onClick={() => send("vote", false, true)}
          >
            Голосовать «Против»
          </button>
        </div>

        {!isConnected && (
          <p className="muted" style={{ marginTop: 12 }}>
            Подключите MetaMask в правом верхнем углу, чтобы подписать транзакцию.
          </p>
        )}
        {isConnected && !votingOpen && (
          <p className="muted" style={{ marginTop: 12 }}>
            Приём голосов закрыт владельцем контракта.
          </p>
        )}
        {isConnected && votingOpen && alreadyVoted && (
          <p className="muted" style={{ marginTop: 12 }}>
            Ваш голос уже учтён — повторная транзакция будет отклонена.
          </p>
        )}

        {isPending && (
          <div className="status loading">Ожидание подтверждения транзакции в MetaMask…</div>
        )}
        {!isPending && hash && isConfirming && (
          <div className="status loading">
            Транзакция отправлена, ожидаем подтверждения…
            <div className="mono" style={{ marginTop: 6 }}>
              {hash}
            </div>
          </div>
        )}
        {isSuccess && (
          <div className="status success">
            {action === "vote" ? "Голос учтён." : "Статус голосования изменён."}
            <div className="mono" style={{ marginTop: 6 }}>
              Хеш транзакции: {hash}
            </div>
          </div>
        )}
        {errorMessage && <div className="status error">Ошибка: {errorMessage}</div>}
      </section>

      {isOwner && (
        <section className="card">
          <h2 className="title" style={{ fontSize: 18 }}>
            Управление голосованием (владелец контракта)
          </h2>
          <p className="subtitle">Функция setVotingOpen защищена модификатором onlyOwner.</p>
          <div className="row">
            <button
              className="ghost"
              disabled={toggleDisabled || votingOpen}
              onClick={() => send("toggle", true, false)}
            >
              Закрыть приём голосов
            </button>
            <button
              className="ghost"
              disabled={toggleDisabled || !votingOpen}
              onClick={() => send("toggle", true, true)}
            >
              Открыть приём голосов
            </button>
          </div>
        </section>
      )}
    </>
  );
}
