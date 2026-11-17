import Link from "next/link";
import { ConnectButton } from "./ConnectButton";

export function Header() {
  return (
    <header className="header">
      <nav className="nav">
        <Link href="/">Результаты</Link>
        <Link href="/vote">Голосование</Link>
      </nav>
      <ConnectButton />
    </header>
  );
}
