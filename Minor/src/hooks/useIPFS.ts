/**
 * useIPFS Hook
 * Wrapper around IPFS functions with progress tracking and error handling
 */

import { useState, useCallback } from "react";
import { uploadFileToPinata, uploadJSONToPinata, fetchJSONFromIPFS } from "@/lib/ipfs";

export interface UseIPFSOptions {
  onProgress?: (progress: number) => void;
  onError?: (error: Error) => void;
  onSuccess?: (ipfsUri: string) => void;
}

export function useIPFS(options?: UseIPFSOptions) {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<Error | null>(null);
  const [ipfsUri, setIpfsUri] = useState<string | null>(null);

  const uploadFile = useCallback(
    async (file: File | Blob) => {
      setIsUploading(true);
      setProgress(0);
      setError(null);
      setIpfsUri(null);

      try {
        // Simulate progress (actual progress would require XMLHttpRequest)
        const progressInterval = setInterval(() => {
          setProgress((prev) => {
            if (prev >= 90) {
              clearInterval(progressInterval);
              return prev;
            }
            return prev + 10;
          });
        }, 200);

        const uri = await uploadFileToPinata(file);
        clearInterval(progressInterval);
        setProgress(100);
        setIpfsUri(uri);
        if (options?.onSuccess) {
          options.onSuccess(uri);
        }
        return uri;
      } catch (err) {
        const error = err instanceof Error ? err : new Error("Upload failed");
        setError(error);
        if (options?.onError) {
          options.onError(error);
        }
        throw error;
      } finally {
        setIsUploading(false);
      }
    },
    [options]
  );

  const uploadJSON = useCallback(
    async (obj: object) => {
      setIsUploading(true);
      setProgress(0);
      setError(null);
      setIpfsUri(null);

      try {
        const uri = await uploadJSONToPinata(obj);
        setProgress(100);
        setIpfsUri(uri);
        if (options?.onSuccess) {
          options.onSuccess(uri);
        }
        return uri;
      } catch (err) {
        const error = err instanceof Error ? err : new Error("Upload failed");
        setError(error);
        if (options?.onError) {
          options.onError(error);
        }
        throw error;
      } finally {
        setIsUploading(false);
      }
    },
    [options]
  );

  const fetchJSON = useCallback(async <T = any>(ipfsUri: string): Promise<T> => {
    setError(null);
    try {
      return await fetchJSONFromIPFS<T>(ipfsUri);
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Fetch failed");
      setError(error);
      if (options?.onError) {
        options.onError(error);
      }
      throw error;
    }
  }, [options]);

  const reset = useCallback(() => {
    setIsUploading(false);
    setProgress(0);
    setError(null);
    setIpfsUri(null);
  }, []);

  return {
    uploadFile,
    uploadJSON,
    fetchJSON,
    isUploading,
    progress,
    error,
    ipfsUri,
    reset,
  };
}

