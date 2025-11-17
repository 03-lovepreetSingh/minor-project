import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility function to merge Tailwind CSS classes
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format Ethereum address for display
 */
export function formatAddress(address: string, chars = 4): string {
  if (!address) return "";
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

/**
 * Format wei to ETH
 */
export function formatEther(wei: bigint | string): string {
  const value = typeof wei === "string" ? BigInt(wei) : wei;
  const eth = Number(value) / 1e18;
  return eth.toFixed(4);
}

/**
 * Parse date string to timestamp (Unix seconds)
 */
export function dateToTimestamp(dateString: string): number {
  return Math.floor(new Date(dateString).getTime() / 1000);
}

/**
 * Format timestamp to readable date
 */
export function formatDate(timestamp: number | bigint): string {
  const date = new Date(Number(timestamp) * 1000);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Get hackathon status based on current time and timestamps
 */
export function getHackathonStatus(
  registrationEnd: number | bigint,
  submissionEnd: number | bigint,
  judgingEnd: number | bigint
): "upcoming" | "registration" | "submission" | "judging" | "ended" {
  const now = Math.floor(Date.now() / 1000);
  const regEnd = Number(registrationEnd);
  const subEnd = Number(submissionEnd);
  const judgeEnd = Number(judgingEnd);

  if (now < regEnd) return "upcoming";
  if (now < subEnd) return "submission";
  if (now < judgeEnd) return "judging";
  return "ended";
}

/**
 * Resolve IPFS URI to HTTP gateway URL
 * @param ipfsUri IPFS URI in format ipfs://<CID> or just CID
 * @returns HTTP gateway URL
 */
export function resolveIPFSUri(ipfsUri: string): string {
  // Remove ipfs:// prefix if present
  const cid = ipfsUri.replace(/^ipfs:\/\//, "");
  
  // Return Pinata gateway URL (with fallback to public gateways)
  return `https://gateway.pinata.cloud/ipfs/${cid}`;
}

