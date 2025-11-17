"use client";

import { HackathonCard } from "@/components/HackathonCard";
import { useHackathonFactory, fetchHackathonMetadata } from "@/hooks/useHackathonFactory";
import { useHackathon } from "@/hooks/useHackathon";
import { useEffect, useState } from "react";
import { HackathonMetadata, HackathonStatus } from "@/types";
import { getHackathonStatus, formatEther } from "@/lib/utils";
import { Address } from "viem";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CONTRACT_ADDRESSES } from "@/config/contracts";

export default function HackathonsPage() {
  const { hackathons, isLoading, isError, error } = useHackathonFactory();
  const [allHackathons, setAllHackathons] = useState<
    Array<{
      address: string;
      metadata: HackathonMetadata;
      status: HackathonStatus;
      totalPrize: string;
    }>
  >([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingError, setLoadingError] = useState<string | null>(null);

  // Debug logging
  useEffect(() => {
    console.log("HackathonsPage - hackathons:", hackathons);
    console.log("HackathonsPage - isLoading:", isLoading);
    console.log("HackathonsPage - isError:", isError);
    if (error) {
      console.error("HackathonsPage - error:", error);
    }
  }, [hackathons, isLoading, isError, error]);

  useEffect(() => {
    async function loadHackathons() {
      if (hackathons.length === 0) {
        console.log("No hackathons found from factory");
        setAllHackathons([]);
        return;
      }

      console.log(`Loading ${hackathons.length} hackathons...`);
      setLoadingError(null);

      const loaded = await Promise.all(
        hackathons.map(async (address) => {
          try {
            // Fetch hackathon info via API or direct contract read
            const response = await fetch(`/api/hackathon/${address}`);
            if (!response.ok) return null;
            const info = await response.json();
            if (!info) return null;

            // Validate metadataCID before fetching
            if (!info.metadataCID || info.metadataCID.trim() === "" || info.metadataCID === "ipfs://") {
              console.warn(`Invalid metadata CID for hackathon ${address}:`, info.metadataCID);
              return null;
            }

            const metadata = await fetchHackathonMetadata(info.metadataCID);
            const status = getHackathonStatus(
              Number(info.registrationEnd),
              Number(info.submissionEnd),
              Number(info.judgingEnd)
            );
            const totalPrize = info.prizes
              .reduce((sum: bigint, prize: bigint) => sum + BigInt(prize), 0n)
              .toString();
            const totalPrizeFormatted = formatEther(totalPrize);

            return {
              address,
              metadata,
              status,
              totalPrize: totalPrizeFormatted,
            };
          } catch (error) {
            console.error(`Error loading hackathon ${address}:`, error);
            const errorMsg = error instanceof Error ? error.message : String(error);
            setLoadingError(`Failed to load some hackathons: ${errorMsg}`);
            // Return null to skip this hackathon instead of crashing
            return null;
          }
        })
      );

      const validHackathons = loaded.filter((h) => h !== null) as any;
      console.log(`Successfully loaded ${validHackathons.length} out of ${hackathons.length} hackathons`);
      setAllHackathons(validHackathons);
    }

    loadHackathons();
  }, [hackathons]);

  const filteredHackathons = allHackathons.filter((h) =>
    h.metadata.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    h.metadata.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="mb-4 text-4xl font-bold">All Hackathons</h1>
        <Input
          placeholder="Search hackathons..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-md"
        />
      </div>

      {isError ? (
        <div className="rounded-lg border border-destructive bg-destructive/10 p-6">
          <h2 className="mb-2 text-xl font-semibold text-destructive">Error Loading Hackathons</h2>
          <p className="mb-4 text-muted-foreground">
            Failed to fetch hackathons from the factory contract. This may happen if:
          </p>
          <ul className="mb-4 list-disc space-y-2 pl-6 text-sm text-muted-foreground">
            <li>The factory contract is not deployed</li>
            <li>The Hardhat node is not running</li>
            <li>Network connection issues</li>
            <li>Invalid factory address in config</li>
          </ul>
          {error && (
            <div className="mb-4 rounded bg-muted p-3 text-sm">
              <strong>Error details:</strong> {error.message || String(error)}
            </div>
          )}
          <p className="text-sm text-muted-foreground">
            Make sure:
          </p>
          <ul className="list-disc space-y-1 pl-6 text-sm text-muted-foreground">
            <li>Hardhat node is running: <code className="rounded bg-muted px-1">npm run hardhat:node</code></li>
            <li>Contracts are deployed: <code className="rounded bg-muted px-1">npm run hardhat:deploy:local</code></li>
            <li>Factory address in config: <code className="rounded bg-muted px-1">{CONTRACT_ADDRESSES.FACTORY}</code></li>
          </ul>
        </div>
      ) : isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : hackathons.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">No hackathons found.</p>
          <p className="text-sm text-muted-foreground mb-4">
            The factory contract has no hackathons yet. Create one to get started!
          </p>
          <Button asChild>
            <Link href="/create">Create Hackathon</Link>
          </Button>
        </div>
      ) : filteredHackathons.length > 0 ? (
        <>
          {loadingError && (
            <div className="mb-4 rounded-lg border border-yellow-500 bg-yellow-500/10 p-4">
              <p className="text-sm text-yellow-700 dark:text-yellow-400">{loadingError}</p>
            </div>
          )}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredHackathons.map((hackathon) => (
              <HackathonCard key={hackathon.address} {...hackathon} />
            ))}
          </div>
        </>
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No hackathons match your search.</p>
        </div>
      )}
    </div>
  );
}

