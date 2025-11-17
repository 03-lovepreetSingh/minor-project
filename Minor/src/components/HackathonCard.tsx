"use client";

import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HackathonMetadata, HackathonStatus } from "@/types";
import { formatDate, getHackathonStatus, resolveIPFSUri } from "@/lib/utils";
import { formatEther } from "@/lib/utils";

interface HackathonCardProps {
  address: string;
  metadata: HackathonMetadata;
  status: HackathonStatus;
  totalPrize?: string;
}

export function HackathonCard({ address, metadata, status, totalPrize }: HackathonCardProps) {
  const statusColors = {
    upcoming: "bg-blue-500",
    registration: "bg-green-500",
    submission: "bg-yellow-500",
    judging: "bg-purple-500",
    ended: "bg-gray-500",
  };

  const statusLabels = {
    upcoming: "Upcoming",
    registration: "Registration Open",
    submission: "Submissions Open",
    judging: "Judging",
    ended: "Ended",
  };

  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-lg">
      <div className="relative h-48 w-full">
        <Image
          src={resolveIPFSUri(metadata.banner)}
          alt={metadata.title}
          fill
          className="object-cover"
          onError={(e) => {
            // Fallback to placeholder
            e.currentTarget.src = "/placeholder-banner.jpg";
          }}
        />
        <Badge className={`absolute top-4 right-4 ${statusColors[status]}`}>
          {statusLabels[status]}
        </Badge>
      </div>
      
      <CardHeader>
        <CardTitle className="line-clamp-2">{metadata.title}</CardTitle>
        <CardDescription className="line-clamp-3">
          {metadata.description}
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-2 text-sm">
          {totalPrize && (
            <div className="font-semibold text-primary">
              Total Prize: {totalPrize} ETH
            </div>
          )}
          <div className="text-muted-foreground">
            Ends: {formatDate(new Date(metadata.submissionEnd).getTime() / 1000)}
          </div>
          {metadata.tags && metadata.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {metadata.tags.slice(0, 3).map((tag, i) => (
                <Badge key={i} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </CardContent>
      
      <CardFooter>
        <Button asChild className="w-full">
          <Link href={`/hackathons/${address}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

