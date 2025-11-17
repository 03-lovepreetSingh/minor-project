/**
 * useContractWrite Hook
 * Wrapper for executing contract transactions using wagmi
 */

import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { Address } from "viem";
import { useState } from "react";

export interface UseContractWriteOptions {
  address: Address;
  abi: any[];
  functionName: string;
  onSuccess?: (hash: string) => void;
  onError?: (error: Error) => void;
}

export function useContractWrite({
  address,
  abi,
  functionName,
  onSuccess,
  onError,
}: UseContractWriteOptions) {
  const [txHash, setTxHash] = useState<string | null>(null);

  const {
    writeContract,
    data: hash,
    isPending: isWriting,
    error: writeError,
    reset,
  } = useWriteContract();

  const {
    isLoading: isConfirming,
    isSuccess: isConfirmed,
    isError: isTxError,
    error: txError,
  } = useWaitForTransactionReceipt({
    hash,
  });

  const write = async (args?: any[], value?: bigint) => {
    try {
      const hash = await writeContract({
        address,
        abi,
        functionName,
        args,
        value,
      });
      setTxHash(hash);
      if (onSuccess) {
        onSuccess(hash);
      }
    } catch (error) {
      if (onError) {
        onError(error as Error);
      }
    }
  };

  return {
    write,
    hash: hash || txHash,
    isPending: isWriting || isConfirming,
    isSuccess: isConfirmed,
    isError: isTxError || !!writeError,
    error: txError || writeError,
    reset,
  };
}

