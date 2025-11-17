"use client";

import { useParams } from "next/navigation";
import { useHackathon } from "@/hooks/useHackathon";
import { fetchHackathonMetadata, fetchJSONFromIPFS } from "@/hooks/useHackathonFactory";
import { useContractWrite } from "@/hooks/useContractWrite";
import { useWallet } from "@/hooks/useWallet";
import { useEffect, useState } from "react";
import { HackathonMetadata, SubmissionMetadata } from "@/types";
import { Address } from "viem";
import HackathonABI from "@/abis/Hackathon.json";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatAddress, formatDate, formatEther, resolveIPFSUri, getHackathonStatus } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { useToast } from "@/components/ui/use-toast";

export default function HackathonDetailPage() {
  const params = useParams();
  const address = params.address as string;
  const { address: userAddress, isConnected } = useWallet();
  const { info, participants, submissions, isLoading, isError, error, refetch } = useHackathon(address as Address);
  const [metadata, setMetadata] = useState<HackathonMetadata | null>(null);
  const [submissionMetadatas, setSubmissionMetadatas] = useState<Array<{ submission: any; metadata: SubmissionMetadata }>>([]);
  const { toast } = useToast();

  const { write: register, isPending: isRegistering } = useContractWrite({
    address: address as Address,
    abi: HackathonABI,
    functionName: "register",
    onSuccess: () => {
      toast({ title: "Success", description: "Registered successfully!" });
      refetch();
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const [isLoadingMetadata, setIsLoadingMetadata] = useState(false);
  const [metadataError, setMetadataError] = useState<string | null>(null);

  useEffect(() => {
    async function loadMetadata() {
      if (!info) return;
      
      setIsLoadingMetadata(true);
      setMetadataError(null);
      
      try {
        // Check if metadataCID is valid
        if (!info.metadataCID || info.metadataCID.trim() === "" || info.metadataCID === "ipfs://") {
          console.error("Invalid metadata CID:", info.metadataCID);
          setMetadataError("Invalid metadata CID");
          setMetadata(null);
          setIsLoadingMetadata(false);
          return;
        }

        console.log("Loading metadata from IPFS:", info.metadataCID);
        const meta = await fetchHackathonMetadata(info.metadataCID);
        console.log("Metadata loaded successfully:", meta);
        setMetadata(meta);
        setMetadataError(null);
      } catch (error) {
        console.error("Error loading metadata:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        setMetadataError(errorMessage);
        // Set a default metadata to prevent UI crash
        setMetadata({
          title: "Hackathon",
          description: "Metadata could not be loaded from IPFS. The hackathon may not have been fully created.",
          banner: "",
          registrationEnd: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          submissionEnd: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
          judgingEnd: new Date(Date.now() + 17 * 24 * 60 * 60 * 1000).toISOString(),
          prizes: [],
        });
      } finally {
        setIsLoadingMetadata(false);
      }
    }
    loadMetadata();
  }, [info]);

  useEffect(() => {
    async function loadSubmissions() {
      if (!submissions || submissions.length === 0) return;
      try {
        const loaded = await Promise.all(
          submissions.map(async (sub) => {
            try {
              const meta = await fetchJSONFromIPFS<SubmissionMetadata>(sub.submissionCID);
              return { submission: sub, metadata: meta };
            } catch (error) {
              console.error(`Error loading submission ${sub.submissionCID}:`, error);
              return null;
            }
          })
        );
        setSubmissionMetadatas(loaded.filter((s) => s !== null) as any);
      } catch (error) {
        console.error("Error loading submissions:", error);
      }
    }
    loadSubmissions();
  }, [submissions]);

  if (isError) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="rounded-lg border border-destructive bg-destructive/10 p-6">
          <h2 className="mb-2 text-xl font-semibold text-destructive">Error Loading Hackathon</h2>
          <p className="mb-4 text-muted-foreground">
            Failed to read hackathon contract. This may happen if:
          </p>
          <ul className="mb-4 list-disc space-y-2 pl-6 text-sm text-muted-foreground">
            <li>The contract address is invalid: <code className="rounded bg-muted px-1">{address}</code></li>
            <li>The contract is not deployed on this network</li>
            <li>The Hardhat node is not running</li>
            <li>Network connection issues</li>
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
            <li>You're on the correct network (Localhost 8545)</li>
          </ul>
        </div>
      </div>
    );
  }

  if (isLoading || !info) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <div className="mb-4 text-lg">Loading hackathon...</div>
          <div className="h-8 w-64 animate-pulse rounded bg-muted mx-auto" />
        </div>
      </div>
    );
  }

  if (isLoadingMetadata) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <div className="mb-4 text-lg">Loading metadata from IPFS...</div>
          <div className="h-8 w-64 animate-pulse rounded bg-muted mx-auto" />
        </div>
      </div>
    );
  }

  if (!metadata) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="rounded-lg border border-destructive bg-destructive/10 p-6">
          <h2 className="mb-2 text-xl font-semibold text-destructive">Error Loading Metadata</h2>
          <p className="mb-4 text-muted-foreground">
            Could not load hackathon metadata from IPFS. This may happen if:
          </p>
          <ul className="mb-4 list-disc space-y-2 pl-6 text-sm text-muted-foreground">
            <li>The hackathon metadata was not properly uploaded to IPFS</li>
            <li>The IPFS CID is invalid: <code className="rounded bg-muted px-1">{info.metadataCID || "N/A"}</code></li>
            <li>The IPFS gateway is temporarily unavailable</li>
          </ul>
          {metadataError && (
            <div className="mb-4 rounded bg-muted p-3 text-sm">
              <strong>Error details:</strong> {metadataError}
            </div>
          )}
          <p className="text-sm text-muted-foreground">
            You can still view the hackathon contract details below, but some information may be missing.
          </p>
        </div>
        {/* Show contract info even without metadata */}
        <div className="mt-8">
          <h2 className="mb-4 text-2xl font-bold">Contract Information</h2>
          <div className="space-y-2 text-sm">
            <div><strong>Factory Address:</strong> {address}</div>
            <div><strong>Organizer:</strong> {formatAddress(info.organizer)}</div>
            <div><strong>Metadata CID:</strong> {info.metadataCID || "Not set"}</div>
            <div><strong>Participants:</strong> {Number(info.participantCount)}</div>
            <div><strong>Submissions:</strong> {Number(info.submissionCount)}</div>
          </div>
        </div>
      </div>
    );
  }

  const isOrganizer = isConnected && userAddress?.toLowerCase() === info.organizer.toLowerCase();
  const isParticipant = participants.includes(userAddress as Address);
  const status = getHackathonStatus(
    Number(info.registrationEnd),
    Number(info.submissionEnd),
    Number(info.judgingEnd)
  );

  return (
    <div className="container mx-auto px-4 py-12">
      {metadata.banner && (
        <div className="relative mb-8 h-64 w-full overflow-hidden rounded-lg">
          <Image
            src={resolveIPFSUri(metadata.banner)}
            alt={metadata.title || "Hackathon banner"}
            fill
            className="object-cover"
            onError={(e) => {
              console.error("Banner image failed to load from IPFS:", metadata.banner);
              e.currentTarget.src = "/placeholder-banner.jpg";
            }}
            onLoad={() => {
              console.log("Banner image loaded successfully from IPFS:", metadata.banner);
            }}
          />
        </div>
      )}

      <div className="mb-8">
        <h1 className="mb-4 text-4xl font-bold">{metadata.title || "Untitled Hackathon"}</h1>
        <p className="mb-4 text-lg text-muted-foreground">{metadata.description || "No description available"}</p>
        
        <div className="flex flex-wrap gap-4 mb-4">
          <Badge variant="secondary">Status: {status}</Badge>
          {metadata.tags && metadata.tags.length > 0 && metadata.tags.map((tag, i) => (
            <Badge key={i}>{tag}</Badge>
          ))}
        </div>

        {/* Display additional IPFS metadata */}
        {(metadata.website || metadata.contact || metadata.rules) && (
          <div className="mt-4 space-y-2 text-sm">
            {metadata.website && (
              <div>
                <strong>Website: </strong>
                <Link href={metadata.website} target="_blank" className="text-primary hover:underline">
                  {metadata.website}
                </Link>
              </div>
            )}
            {metadata.contact && (
              <div>
                <strong>Contact: </strong>
                <Link href={`mailto:${metadata.contact}`} className="text-primary hover:underline">
                  {metadata.contact}
                </Link>
              </div>
            )}
            {metadata.rules && (
              <div className="mt-2">
                <strong>Rules & Guidelines:</strong>
                <p className="mt-1 text-muted-foreground whitespace-pre-wrap">{metadata.rules}</p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Timeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <div className="font-semibold">Registration End</div>
              <div className="text-sm text-muted-foreground">{formatDate(info.registrationEnd)}</div>
            </div>
            <div>
              <div className="font-semibold">Submission End</div>
              <div className="text-sm text-muted-foreground">{formatDate(info.submissionEnd)}</div>
            </div>
            <div>
              <div className="font-semibold">Judging End</div>
              <div className="text-sm text-muted-foreground">{formatDate(info.judgingEnd)}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Prizes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {info.prizes.map((prize, i) => (
                <div key={i} className="flex justify-between">
                  <span>Rank {i + 1}</span>
                  <span className="font-semibold">{formatEther(prize)} ETH</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Actions</h2>
        </div>
        <div className="flex gap-4">
          {!isParticipant && status === "upcoming" && (
            <Button
              onClick={() => register()}
              disabled={!isConnected || isRegistering}
            >
              {isConnected ? "Register" : "Connect Wallet to Register"}
            </Button>
          )}
          {isParticipant && status === "submission" && (
            <Button asChild>
              <Link href={`/hackathons/${address}/submit`}>Submit Project</Link>
            </Button>
          )}
        </div>
      </div>

      <div className="mt-8">
        <h2 className="mb-4 text-2xl font-bold">Participants ({participants.length})</h2>
        <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
          {participants.map((addr, i) => (
            <div key={i} className="rounded border p-2 text-sm">
              {formatAddress(addr)}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8">
        <h2 className="mb-4 text-2xl font-bold">Submissions ({submissionMetadatas.length})</h2>
        {submissionMetadatas.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No submissions yet.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {submissionMetadatas.map(({ submission, metadata: subMeta }, i) => (
              <Card key={i}>
                <CardHeader>
                  <CardTitle>{subMeta.title || "Untitled Submission"}</CardTitle>
                  <CardDescription>{subMeta.description || "No description"}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="font-semibold">Submitter: </span>
                      {formatAddress(submission.submitter)}
                    </div>
                    
                    {subMeta.repo && (
                      <div>
                        <span className="font-semibold">Repository: </span>
                        <Link href={subMeta.repo} target="_blank" className="text-primary hover:underline break-all">
                          {subMeta.repo}
                        </Link>
                      </div>
                    )}
                    
                    {subMeta.demo && (
                      <div>
                        <span className="font-semibold">Demo: </span>
                        <Link href={subMeta.demo} target="_blank" className="text-primary hover:underline break-all">
                          {subMeta.demo}
                        </Link>
                      </div>
                    )}

                    {subMeta.video && (
                      <div>
                        <span className="font-semibold">Video: </span>
                        <Link href={subMeta.video} target="_blank" className="text-primary hover:underline break-all">
                          {subMeta.video}
                        </Link>
                      </div>
                    )}

                    {subMeta.files && subMeta.files.length > 0 && (
                      <div>
                        <span className="font-semibold">Files: </span>
                        <div className="mt-1 space-y-1">
                          {subMeta.files.map((file, idx) => {
                            // Handle both string array and object array
                            const fileUri = typeof file === "string" ? file : file.uri;
                            const fileName = typeof file === "string" ? file.replace(/^ipfs:\/\//, "").substring(0, 30) : file.name;
                            return (
                              <div key={idx}>
                                <Link 
                                  href={resolveIPFSUri(fileUri)} 
                                  target="_blank" 
                                  className="text-primary hover:underline text-xs break-all"
                                >
                                  {fileName}...
                                </Link>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {subMeta.team && subMeta.team.length > 0 && (
                      <div>
                        <span className="font-semibold">Team: </span>
                        <div className="mt-1 space-y-1">
                          {subMeta.team.map((member, idx) => {
                            // Handle both object array and string array
                            if (typeof member === "string") {
                              return (
                                <div key={idx} className="text-xs">
                                  {formatAddress(member)}
                                </div>
                              );
                            } else {
                              return (
                                <div key={idx} className="text-xs">
                                  {member.name || "Unknown"} {member.email && `(${member.email})`} {member.address && `- ${formatAddress(member.address)}`}
                                </div>
                              );
                            }
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {isOrganizer && (
        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Organizer Controls</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                You are the organizer of this hackathon.
              </p>
              {/* Add distribute prizes functionality here */}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

