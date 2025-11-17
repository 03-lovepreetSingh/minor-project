/**
 * IPFS Integration Module using Pinata
 * Provides functions to upload files and JSON metadata to IPFS via Pinata
 * Supports both server-side (Node.js) and client-side usage
 */

const PINATA_GATEWAY = "https://gateway.pinata.cloud/ipfs";
const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100 MB default

export interface PinataResponse {
  IpfsHash: string;
  PinSize: number;
  Timestamp: string;
}

/**
 * Upload a file to Pinata IPFS
 * @param file File or Blob to upload
 * @returns IPFS URI in format ipfs://<CID>
 */
export async function uploadFileToPinata(file: File | Blob): Promise<string> {
  // Validate file size
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`File size exceeds maximum allowed size of ${MAX_FILE_SIZE / 1024 / 1024} MB`);
  }

  // Check if we're in browser (client-side)
  if (typeof window !== "undefined") {
    return uploadFileClientSide(file);
  } else {
    // Server-side upload
    return uploadFileServerSide(file);
  }
}

/**
 * Upload JSON object to Pinata IPFS
 * @param obj JavaScript object to upload as JSON
 * @returns IPFS URI in format ipfs://<CID>
 */
export async function uploadJSONToPinata(obj: object): Promise<string> {
  const jsonString = JSON.stringify(obj);
  const jsonBlob = new Blob([jsonString], { type: "application/json" });

  if (typeof window !== "undefined") {
    return uploadFileClientSide(jsonBlob, "application/json");
  } else {
    return uploadJSONServerSide(obj);
  }
}

/**
 * Client-side file upload (uses API route as proxy for security)
 */
async function uploadFileClientSide(file: File | Blob, contentType?: string): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  if (contentType) {
    formData.append("contentType", contentType);
  }

  const response = await fetch("/api/ipfs/upload", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Upload failed" }));
    throw new Error(error.message || "Failed to upload file to IPFS");
  }

  const data = await response.json();
  return `ipfs://${data.IpfsHash}`;
}

/**
 * Server-side file upload (direct Pinata SDK usage)
 * Note: This function is used by the API route, not directly
 */
async function uploadFileServerSide(file: File | Blob): Promise<string> {
  const PINATA_JWT = process.env.PINATA_JWT;
  
  if (!PINATA_JWT) {
    throw new Error("PINATA_JWT environment variable is not set");
  }

  // Convert Blob to Buffer for Node.js
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Use native FormData in Node.js 18+ or form-data package
  const formData = new FormData();
  const blob = new Blob([buffer], { type: file.type || "application/octet-stream" });
  formData.append("file", blob, "file");

  const metadata = JSON.stringify({
    name: "hackathon-file",
  });

  formData.append("pinataMetadata", metadata);

  const options = JSON.stringify({
    cidVersion: 0,
  });

  formData.append("pinataOptions", options);

  try {
    const response = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PINATA_JWT}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Upload failed" }));
      throw new Error(error.message || "Failed to upload file to Pinata");
    }

    const data: PinataResponse = await response.json();
    return `ipfs://${data.IpfsHash}`;
  } catch (error) {
    console.error("Pinata upload error:", error);
    throw new Error(`IPFS upload failed: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Server-side JSON upload (direct Pinata SDK usage)
 */
async function uploadJSONServerSide(obj: object): Promise<string> {
  const PINATA_JWT = process.env.PINATA_JWT;
  
  if (!PINATA_JWT) {
    throw new Error("PINATA_JWT environment variable is not set");
  }

  try {
    const response = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${PINATA_JWT}`,
      },
      body: JSON.stringify({
        pinataContent: obj,
        pinataMetadata: {
          name: "hackathon-metadata",
        },
        pinataOptions: {
          cidVersion: 0,
        },
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Upload failed" }));
      throw new Error(error.message || "Failed to upload JSON to Pinata");
    }

    const data: PinataResponse = await response.json();
    return `ipfs://${data.IpfsHash}`;
  } catch (error) {
    console.error("Pinata JSON upload error:", error);
    throw new Error(`IPFS JSON upload failed: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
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
  return `${PINATA_GATEWAY}/${cid}`;
}

/**
 * Fetch content from IPFS
 * @param ipfsUri IPFS URI
 * @returns Fetched content as text
 */
export async function fetchFromIPFS(ipfsUri: string): Promise<string> {
  if (!ipfsUri || ipfsUri.trim() === "") {
    throw new Error("IPFS URI is empty");
  }

  // Extract CID
  let cid = ipfsUri.trim();
  if (cid.startsWith("ipfs://")) {
    cid = cid.replace("ipfs://", "");
  }

  // List of gateways to try (in order)
  const gateways = [
    `https://gateway.pinata.cloud/ipfs/${cid}`,
    `https://ipfs.io/ipfs/${cid}`,
    `https://cloudflare-ipfs.com/ipfs/${cid}`,
    `https://dweb.link/ipfs/${cid}`,
  ];

  let lastError: Error | null = null;

  for (const gatewayUrl of gateways) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch(gatewayUrl, {
        method: "GET",
        headers: {
          "Accept": "application/json, text/plain, */*",
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const text = await response.text();
        if (text && text.trim() !== "") {
          return text;
        }
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        lastError = new Error("Request timeout");
      } else {
        lastError = error instanceof Error ? error : new Error(String(error));
      }
      // Continue to next gateway
      continue;
    }
  }

  // All gateways failed
  throw new Error(
    `Failed to fetch from IPFS after trying ${gateways.length} gateways. CID: ${cid.substring(0, 20)}... Error: ${lastError?.message || "Unknown"}`
  );
}

/**
 * Fetch JSON from IPFS
 * @param ipfsUri IPFS URI
 * @returns Parsed JSON object
 */
export async function fetchJSONFromIPFS<T = any>(ipfsUri: string): Promise<T> {
  if (!ipfsUri || ipfsUri.trim() === "") {
    throw new Error("IPFS URI is empty or invalid");
  }

  // Handle both ipfs://CID and plain CID formats
  let cid = ipfsUri.trim();
  if (cid.startsWith("ipfs://")) {
    cid = cid.replace("ipfs://", "");
  }

  // Validate CID format (basic check)
  if (cid.length < 10) {
    throw new Error(`Invalid IPFS CID format: ${cid}`);
  }

  try {
    const text = await fetchFromIPFS(ipfsUri);
    if (!text || text.trim() === "") {
      throw new Error("Empty response from IPFS");
    }
    return JSON.parse(text) as T;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error(`Failed to fetch JSON from IPFS (${ipfsUri}):`, errorMessage);
    throw new Error(`Failed to fetch metadata from IPFS: ${errorMessage}. CID: ${cid.substring(0, 20)}...`);
  }
}

