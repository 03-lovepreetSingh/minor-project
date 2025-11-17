/**
 * useContractRead Hook
 * Wrapper for reading contract view functions using wagmi
 */

import { useReadContract } from "wagmi";
import { Address } from "viem";

export interface UseContractReadOptions {
  address: Address;
  abi: any[];
  functionName: string;
  args?: any[];
  enabled?: boolean;
}

export function useContractRead<T = any>({
  address,
  abi,
  functionName,
  args,
  enabled = true,
}: UseContractReadOptions) {
  const { data, isLoading, isError, error, refetch } = useReadContract({
    address,
    abi,
    functionName,
    args,
    query: {
      enabled: enabled && !!address,
    },
  });

  return {
    data: data as T | undefined,
    isLoading,
    isError,
    error,
    refetch,
  };
}

