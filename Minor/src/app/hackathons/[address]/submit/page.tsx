"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useContractWrite } from "@/hooks/useContractWrite";
import { useIPFS } from "@/hooks/useIPFS";
import { useWallet } from "@/hooks/useWallet";
import { Address } from "viem";
import HackathonABI from "@/abis/Hackathon.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast";
import { SubmissionMetadata } from "@/types";

export default function SubmitPage() {
  const params = useParams();
  const router = useRouter();
  const address = params.address as string;
  const { address: userAddress, isConnected } = useWallet();
  const { toast } = useToast();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [repo, setRepo] = useState("");
  const [demo, setDemo] = useState("");
  const [files, setFiles] = useState<File[]>([]);

  const { uploadFile, uploadJSON, isUploading, progress } = useIPFS({
    onSuccess: () => {
      toast({ title: "Upload successful", description: "File uploaded to IPFS" });
    },
    onError: (error) => {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
    },
  });

  const { write: submitProject, isPending: isSubmitting } = useContractWrite({
    address: address as Address,
    abi: HackathonABI,
    functionName: "submitProject",
    onSuccess: () => {
      toast({ title: "Success", description: "Project submitted successfully!" });
      router.push(`/hackathons/${address}`);
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isConnected) {
      toast({ title: "Error", description: "Please connect your wallet", variant: "destructive" });
      return;
    }

    try {
      // Upload files to IPFS
      const fileUris: Array<{ name: string; uri: string }> = [];
      for (const file of files) {
        const uri = await uploadFile(file);
        fileUris.push({ name: file.name, uri });
      }

      // Create submission metadata
      const submissionMetadata: SubmissionMetadata = {
        title,
        description,
        repo: repo || undefined,
        demo: demo || undefined,
        files: fileUris.length > 0 ? fileUris : undefined,
        timestamp: new Date().toISOString(),
      };

      // Upload metadata to IPFS
      const metadataUri = await uploadJSON(submissionMetadata);

      // Extract CID from ipfs://<CID>
      const cid = metadataUri.replace(/^ipfs:\/\//, "");

      // Submit to contract
      submitProject([cid]);
    } catch (error) {
      console.error("Submission error:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to submit project",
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
            <CardDescription>Please connect your wallet to submit a project</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <h1 className="mb-8 text-4xl font-bold">Submit Project</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Project Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium mb-2">
                Project Title *
              </label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="My Awesome Project"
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
                placeholder="Describe your project..."
                rows={6}
              />
            </div>

            <div>
              <label htmlFor="repo" className="block text-sm font-medium mb-2">
                Repository URL
              </label>
              <Input
                id="repo"
                type="url"
                value={repo}
                onChange={(e) => setRepo(e.target.value)}
                placeholder="https://github.com/username/repo"
              />
            </div>

            <div>
              <label htmlFor="demo" className="block text-sm font-medium mb-2">
                Demo URL
              </label>
              <Input
                id="demo"
                type="url"
                value={demo}
                onChange={(e) => setDemo(e.target.value)}
                placeholder="https://demo.example.com"
              />
            </div>

            <div>
              <label htmlFor="files" className="block text-sm font-medium mb-2">
                Files (ZIP, PDF, Images)
              </label>
              <Input
                id="files"
                type="file"
                multiple
                onChange={handleFileChange}
                accept=".zip,.pdf,.png,.jpg,.jpeg"
              />
              {files.length > 0 && (
                <div className="mt-2 text-sm text-muted-foreground">
                  {files.length} file(s) selected
                </div>
              )}
            </div>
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
            disabled={!title || !description || isUploading || isSubmitting}
            className="flex-1"
          >
            {isSubmitting ? "Submitting..." : "Submit Project"}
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

