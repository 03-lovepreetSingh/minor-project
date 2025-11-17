"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            Build the Future of
            <span className="text-primary"> Web3</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground sm:text-xl">
            Join decentralized hackathons, showcase your projects, and compete for prizes.
            All on-chain, all transparent.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Button asChild size="lg">
              <Link href="/hackathons">Explore Hackathons</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/create">Create Hackathon</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

