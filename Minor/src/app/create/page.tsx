"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useContractWrite } from "@/hooks/useContractWrite";
import { useIPFS } from "@/hooks/useIPFS";
import { useWallet } from "@/hooks/useWallet";
import { CONTRACT_ADDRESSES } from "@/config/contracts";
import FactoryABI from "@/abis/HackathonFactory.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast";
import { HackathonMetadata } from "@/types";
import { dateToTimestamp } from "@/lib/utils";
import { Address } from "viem";

export default function CreatePage() {
  const router = useRouter();
  const { address, isConnected } = useWallet();
  const { toast } = useToast();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [registrationEnd, setRegistrationEnd] = useState("");
  const [submissionEnd, setSubmissionEnd] = useState("");
  const [judgingEnd, setJudgingEnd] = useState("");
  const [prizes, setPrizes] = useState<string[]>(["1.0", "0.5", "0.25"]);
  const [tags, setTags] = useState("");

  const { uploadFile, uploadJSON, isUploading, progress } = useIPFS({
    onSuccess: () => {
      toast({ title: "Upload successful", description: "File uploaded to IPFS" });
    },
    onError: (error) => {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
    },
  });

  const { write: createHackathon, isPending: isCreating } = useContractWrite({
    address: CONTRACT_ADDRESSES.FACTORY as Address,
    abi: FactoryABI,
    functionName: "createHackathon",
    onSuccess: () => {
      toast({ title: "Success", description: "Hackathon created successfully!" });
      router.push("/hackathons");
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isConnected || !address) {
      toast({ title: "Error", description: "Please connect your wallet", variant: "destructive" });
      return;
    }

    try {
      // Upload banner to IPFS
      let bannerUri = "";
      if (bannerFile) {
        bannerUri = await uploadFile(bannerFile);
      }

      // Create hackathon metadata
      const metadata: HackathonMetadata = {
        title,
        description,
        banner: bannerUri || "ipfs://QmPlaceholder",
        registrationEnd: new Date(registrationEnd).toISOString(),
        submissionEnd: new Date(submissionEnd).toISOString(),
        judgingEnd: new Date(judgingEnd).toISOString(),
        prizes: prizes.map((amount, i) => ({
          rank: i + 1,
          amountWei: (parseFloat(amount) * 1e18).toString(),
        })),
        tags: tags ? tags.split(",").map((t) => t.trim()) : undefined,
      };

      // Upload metadata to IPFS
      const metadataUri = await uploadJSON(metadata);
      const cid = metadataUri.replace(/^ipfs:\/\//, "");

      // Convert dates to timestamps
      const regEnd = dateToTimestamp(registrationEnd);
      const subEnd = dateToTimestamp(submissionEnd);
      const judgeEnd = dateToTimestamp(judgingEnd);

      // Convert prizes to wei
      const prizesWei = prizes.map((amount) => BigInt(Math.floor(parseFloat(amount) * 1e18)));

      // Create hackathon
      createHackathon([cid, address, regEnd, subEnd, judgeEnd, prizesWei]);
    } catch (error) {
      console.error("Creation error:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create hackathon",
        variant: "destructive",
      });
    }
  };

  if (!isConnected) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card>
          <CardHeader>
            <CardTitle>Connect Wallet</CardTitle>
            <CardDescription>Please connect your wallet to create a hackathon</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <h1 className="mb-8 text-4xl font-bold">Create Hackathon</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium mb-2">
                Title *
              </label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="ETH India Hackathon"
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium mb-2">
                Description *
              </label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                placeholder="Build the future of Web3..."
                rows={6}
              />
            </div>

            <div>
              <label htmlFor="banner" className="block text-sm font-medium mb-2">
                Banner Image
              </label>
              <Input
                id="banner"
                type="file"
                accept="image/*"
                onChange={(e) => setBannerFile(e.target.files?.[0] || null)}
              />
            </div>

            <div>
              <label htmlFor="tags" className="block text-sm font-medium mb-2">
                Tags (comma-separated)
              </label>
              <Input
                id="tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="web3, defi, nft"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Timeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label htmlFor="registrationEnd" className="block text-sm font-medium mb-2">
                Registration End *
              </label>
              <Input
                id="registrationEnd"
                type="datetime-local"
                value={registrationEnd}
                onChange={(e) => setRegistrationEnd(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="submissionEnd" className="block text-sm font-medium mb-2">
                Submission End *
              </label>
              <Input
                id="submissionEnd"
                type="datetime-local"
                value={submissionEnd}
                onChange={(e) => setSubmissionEnd(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="judgingEnd" className="block text-sm font-medium mb-2">
                Judging End *
              </label>
              <Input
                id="judgingEnd"
                type="datetime-local"
                value={judgingEnd}
                onChange={(e) => setJudgingEnd(e.target.value)}
                required
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Prizes (ETH)</CardTitle>
            <CardDescription>Enter prize amounts in ETH</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {prizes.map((prize, i) => (
              <div key={i}>
                <label className="block text-sm font-medium mb-2">
                  Rank {i + 1} Prize *
                </label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={prize}
                  onChange={(e) => {
                    const newPrizes = [...prizes];
                    newPrizes[i] = e.target.value;
                    setPrizes(newPrizes);
                  }}
                  required
                />
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() => setPrizes([...prizes, "0"])}
            >
              Add Prize
            </Button>
          </CardContent>
        </Card>

        {isUploading && (
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Uploading to IPFS...</span>
                  <span>{progress}%</span>
                </div>
                <Progress value={progress} />
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex gap-4">
          <Button
            type="submit"
            disabled={!title || !description || isUploading || isCreating}
            className="flex-1"
          >
            {isCreating ? "Creating..." : "Create Hackathon"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}

