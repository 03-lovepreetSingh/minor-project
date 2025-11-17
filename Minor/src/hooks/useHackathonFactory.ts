/**
 * useHackathonFactory Hook
 * Utility to fetch all hackathons and query metadata
 */

import { useEffect } from "react";
import { useContractRead } from "./useContractRead";
import { CONTRACT_ADDRESSES } from "@/config/contracts";
import FactoryABI from "@/abis/HackathonFactory.json";
import { Address } from "viem";
import { fetchJSONFromIPFS } from "@/lib/ipfs";
import { HackathonMetadata } from "@/types";

export function useHackathonFactory() {
  const { 
    data: hackathonAddresses, 
    isLoading, 
    isError,
    error,
    refetch 
  } = useContractRead<Address[]>({
    address: CONTRACT_ADDRESSES.FACTORY as Address,
    abi: FactoryABI,
    functionName: "getAllHackathons",
    enabled: !!CONTRACT_ADDRESSES.FACTORY && CONTRACT_ADDRESSES.FACTORY !== "0x0000000000000000000000000000000000000000",
  });

  // Debug logging
  useEffect(() => {
    if (hackathonAddresses) {
      console.log("Hackathon addresses from factory:", hackathonAddresses);
      console.log("Factory address:", CONTRACT_ADDRESSES.FACTORY);
      console.log("Number of hackathons:", hackathonAddresses.length);
    }
    if (isError) {
      console.error("Error fetching hackathons from factory:", error);
    }
  }, [hackathonAddresses, isError, error]);

  return {
    hackathons: hackathonAddresses || [],
    isLoading,
    isError,
    error,
    refetch,
  };
}

/**
 * Fetch hackathon metadata from IPFS
 */
export async function fetchHackathonMetadata(
  metadataCID: string
): Promise<HackathonMetadata> {
  return fetchJSONFromIPFS<HackathonMetadata>(metadataCID);
}

/**
 * Re-export fetchJSONFromIPFS for convenience
 */
export { fetchJSONFromIPFS };

