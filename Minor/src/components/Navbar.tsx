"use client";

import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";

export function Navbar() {
  const { isConnected } = useAccount();

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold">
          HackQuest
        </Link>
        
        <div className="flex items-center gap-4">
          <Link href="/hackathons" className="text-sm font-medium hover:text-primary">
            Hackathons
          </Link>
          <Link href="/create" className="text-sm font-medium hover:text-primary">
            Create
          </Link>
          {isConnected && (
            <Link href="/dashboard" className="text-sm font-medium hover:text-primary">
              Dashboard
            </Link>
          )}
          
          <ConnectButton />
        </div>
      </div>
    </nav>
  );
}

