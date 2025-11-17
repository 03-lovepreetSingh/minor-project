"use client";

import { useWallet } from "@/hooks/useWallet";
import { useHackathonFactory, fetchHackathonMetadata } from "@/hooks/useHackathonFactory";
import { useHackathon } from "@/hooks/useHackathon";
import { useEffect, useState } from "react";
import { HackathonMetadata } from "@/types";
import { Address } from "viem";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatAddress, formatEther } from "@/lib/utils";

export default function DashboardPage() {
  const { address, isConnected } = useWallet();
  const { hackathons } = useHackathonFactory();
  const [myHackathons, setMyHackathons] = useState<
    Array<{
      address: string;
      metadata: HackathonMetadata;
      info: any;
    }>
  >([]);

  useEffect(() => {
    async function loadMyHackathons() {
      if (!isConnected || !address || hackathons.length === 0) return;

      const loaded = await Promise.all(
        hackathons.map(async (hackathonAddress) => {
          try {
            const response = await fetch(`/api/hackathon/${hackathonAddress}`);
            if (!response.ok) return null;
            const info = await response.json();
            if (!info) return null;
            if (info.organizer.toLowerCase() !== address.toLowerCase()) return null;

            const metadata = await fetchHackathonMetadata(info.metadataCID);
            return {
              address: hackathonAddress,
              metadata,
              info,
            };
          } catch (error) {
            console.error(`Error loading hackathon ${hackathonAddress}:`, error);
            return null;
          }
        })
      );

      setMyHackathons(loaded.filter((h) => h !== null) as any);
    }

    loadMyHackathons();
  }, [hackathons, address, isConnected]);

  if (!isConnected) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card>
          <CardHeader>
            <CardTitle>Connect Wallet</CardTitle>
            <CardDescription>Please connect your wallet to view your dashboard</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="mb-8 text-4xl font-bold">Organizer Dashboard</h1>
      <p className="mb-8 text-muted-foreground">
        Manage your hackathons and view participants and submissions.
      </p>

      {myHackathons.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground mb-4">
              You haven't created any hackathons yet.
            </p>
            <Button asChild className="mx-auto block w-fit">
              <Link href="/create">Create Your First Hackathon</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {myHackathons.map((hackathon) => (
            <Card key={hackathon.address}>
              <CardHeader>
                <CardTitle>{hackathon.metadata.title}</CardTitle>
                <CardDescription>{hackathon.metadata.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm">
                  <div className="font-semibold">Participants</div>
                  <div className="text-muted-foreground">
                    {Number(hackathon.info.participantCount)}
                  </div>
                </div>
                <div className="text-sm">
                  <div className="font-semibold">Submissions</div>
                  <div className="text-muted-foreground">
                    {Number(hackathon.info.submissionCount)}
                  </div>
                </div>
                <div className="text-sm">
                  <div className="font-semibold">Total Prize Pool</div>
                  <div className="text-muted-foreground">
                    {formatEther(
                      hackathon.info.prizes.reduce((sum: bigint, prize: bigint) => sum + prize, 0n)
                    )}{" "}
                    ETH
                  </div>
                </div>
                <Button asChild className="w-full">
                  <Link href={`/hackathons/${hackathon.address}`}>View Details</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

