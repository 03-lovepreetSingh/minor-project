/**
 * useHackathon Hook
 * Fetch contract state for a specific hackathon
 */

import { useContractRead } from "./useContractRead";
import HackathonABI from "@/abis/Hackathon.json";
import { Address } from "viem";
import { HackathonInfo, Submission } from "@/types";

export function useHackathon(contractAddress: Address | undefined) {
  const { 
    data: infoData, 
    isLoading: isLoadingInfo, 
    isError: isErrorInfo,
    error: errorInfo,
    refetch: refetchInfo 
  } = useContractRead<any>({
    address: contractAddress!,
    abi: HackathonABI,
    functionName: "getHackathonInfo",
    enabled: !!contractAddress,
  });

  // Transform the tuple return value into HackathonInfo
  const info: HackathonInfo | undefined = infoData ? (() => {
    try {
      // Handle tuple return: (string, address, uint256, uint256, uint256, uint256[], uint256, uint256)
      const [
        metadataCID,
        organizer,
        registrationEnd,
        submissionEnd,
        judgingEnd,
        prizes,
        participantCount,
        submissionCount,
      ] = infoData as [string, Address, bigint, bigint, bigint, bigint[], bigint, bigint];

      return {
        metadataCID,
        organizer,
        registrationEnd,
        submissionEnd,
        judgingEnd,
        prizes,
        participantCount,
        submissionCount,
      };
    } catch (error) {
      console.error("Error transforming hackathon info:", error);
      return undefined;
    }
  })() : undefined;

  const { 
    data: participants, 
    isLoading: isLoadingParticipants, 
    refetch: refetchParticipants 
  } = useContractRead<Address[]>({
    address: contractAddress!,
    abi: HackathonABI,
    functionName: "getParticipants",
    enabled: !!contractAddress,
  });

  const { 
    data: submissions, 
    isLoading: isLoadingSubmissions, 
    refetch: refetchSubmissions 
  } = useContractRead<Submission[]>({
    address: contractAddress!,
    abi: HackathonABI,
    functionName: "getSubmissions",
    enabled: !!contractAddress,
  });

  // Log errors for debugging
  if (isErrorInfo && errorInfo) {
    console.error("Error reading hackathon info:", errorInfo);
  }

  return {
    info,
    participants: participants || [],
    submissions: submissions || [],
    isLoading: isLoadingInfo || isLoadingParticipants || isLoadingSubmissions,
    isError: isErrorInfo,
    error: errorInfo,
    refetch: () => {
      refetchInfo();
      refetchParticipants();
      refetchSubmissions();
    },
  };
}

