"use client";

import { Hero } from "@/components/Hero";
import { HackathonCard } from "@/components/HackathonCard";
import { useHackathonFactory, fetchHackathonMetadata } from "@/hooks/useHackathonFactory";
import { useHackathon } from "@/hooks/useHackathon";
import { useEffect, useState } from "react";
import { HackathonMetadata, HackathonStatus } from "@/types";
import { getHackathonStatus, formatEther } from "@/lib/utils";
import { Address } from "viem";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { hackathons, isLoading } = useHackathonFactory();
  const [featuredHackathons, setFeaturedHackathons] = useState<
    Array<{
      address: string;
      metadata: HackathonMetadata;
      status: HackathonStatus;
      totalPrize: string;
    }>
  >([]);

  useEffect(() => {
    async function loadHackathons() {
      if (hackathons.length === 0) return;

      // Fetch hackathon info for each address
      const hackathonInfos = await Promise.all(
        hackathons.slice(0, 6).map(async (address) => {
          try {
            // Use contract read directly instead of hook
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
            // Return null to skip this hackathon instead of crashing
            return null;
          }
        })
      );

      setFeaturedHackathons(hackathonInfos.filter((h) => h !== null) as any);
    }

    loadHackathons();
  }, [hackathons]);

  return (
    <div>
      <Hero />
      
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-3xl font-bold">Featured Hackathons</h2>
            <Button asChild variant="outline">
              <Link href="/hackathons">View All</Link>
            </Button>
          </div>

          {isLoading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 animate-pulse rounded-lg bg-muted" />
              ))}
            </div>
          ) : featuredHackathons.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredHackathons.map((hackathon) => (
                <HackathonCard key={hackathon.address} {...hackathon} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No hackathons yet.</p>
              <Button asChild>
                <Link href="/create">Create the First Hackathon</Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      <section className="border-t bg-muted/50 py-12">
        <div className="container mx-auto px-4">
          <h2 className="mb-8 text-center text-2xl font-bold">Partners</h2>
          <div className="flex flex-wrap items-center justify-center gap-8 opacity-60">
            <div className="text-lg font-semibold">Ethereum</div>
            <div className="text-lg font-semibold">Polygon</div>
            <div className="text-lg font-semibold">IPFS</div>
            <div className="text-lg font-semibold">Pinata</div>
          </div>
        </div>
      </section>
    </div>
  );
}

