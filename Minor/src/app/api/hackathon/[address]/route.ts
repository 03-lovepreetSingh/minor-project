/**
 * API Route: Fetch Hackathon Info
 * Server-side helper to fetch hackathon contract state
 */

import { NextRequest, NextResponse } from "next/server";
import { createPublicClient, http } from "viem";
import { localhost, polygonMumbai, polygon } from "viem/chains";
import HackathonABI from "@/abis/Hackathon.json";
import { Address } from "viem";

const getChain = (chainId: number) => {
  if (chainId === 1337 || chainId === 31337) return localhost;
  if (chainId === 80001) return polygonMumbai;
  if (chainId === 137) return polygon;
  return localhost;
};

export async function GET(
  request: NextRequest,
  { params }: { params: { address: string } }
) {
  try {
    const address = params.address as Address;
    const chainId = parseInt(request.nextUrl.searchParams.get("chainId") || "1337");

    console.log("Fetching hackathon info for:", address);
    console.log("Chain ID:", chainId);

    const chain = getChain(chainId);
    const rpcUrl = process.env.NEXT_PUBLIC_RPC_URL || "http://127.0.0.1:8545";

    console.log("RPC URL:", rpcUrl);

    const client = createPublicClient({
      chain,
      transport: http(rpcUrl),
    });

    // Check if contract exists by trying to read bytecode
    try {
      const code = await client.getBytecode({ address });
      if (!code || code === "0x") {
        console.error("No contract code found at address:", address);
        console.error("RPC URL:", rpcUrl);
        console.error("Chain ID:", chainId);
        return NextResponse.json(
          { 
            error: "No contract found at this address",
            address,
            rpcUrl,
            chainId,
            message: "The address does not contain any contract code. Make sure the hackathon contract is deployed at this address."
          },
          { status: 404 }
        );
      }
      console.log("Contract code found, length:", code.length);
    } catch (codeError) {
      console.error("Error checking contract code:", codeError);
      const errorMessage = codeError instanceof Error ? codeError.message : String(codeError);
      return NextResponse.json(
        { 
          error: "Invalid contract address or network issue",
          address,
          rpcUrl,
          chainId,
          details: errorMessage,
          message: "Failed to check if contract exists. Verify the RPC URL and network connection."
        },
        { status: 400 }
      );
    }

    let info;
    try {
      info = await client.readContract({
        address,
        abi: HackathonABI,
        functionName: "getHackathonInfo",
      });
      console.log("Contract read successful, info:", info);
    } catch (readError) {
      console.error("Error reading contract:", readError);
      const errorMessage = readError instanceof Error ? readError.message : String(readError);
      return NextResponse.json(
        {
          error: "Failed to read hackathon contract",
          address,
          details: errorMessage,
          message: "The contract exists but getHackathonInfo() call failed. The contract might not be a Hackathon contract or the function might not exist."
        },
        { status: 500 }
      );
    }

    // Handle the tuple return value
    const [
      metadataCID,
      organizer,
      registrationEnd,
      submissionEnd,
      judgingEnd,
      prizes,
      participantCount,
      submissionCount,
    ] = info as [string, Address, bigint, bigint, bigint, bigint[], bigint, bigint];

    return NextResponse.json({
      metadataCID,
      organizer,
      registrationEnd: registrationEnd.toString(),
      submissionEnd: submissionEnd.toString(),
      judgingEnd: judgingEnd.toString(),
      prizes: prizes.map((p: bigint) => p.toString()),
      participantCount: participantCount.toString(),
      submissionCount: submissionCount.toString(),
    });
  } catch (error) {
    console.error("Error fetching hackathon info:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { 
        error: "Failed to fetch hackathon info",
        details: errorMessage,
        address: params.address
      },
      { status: 500 }
    );
  }
}

