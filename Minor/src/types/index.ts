/**
 * Type definitions for the hackathon platform
 */

export interface HackathonMetadata {
  title: string;
  description: string;
  banner: string; // ipfs:// URI
  registrationEnd: string; // ISO 8601
  submissionEnd: string; // ISO 8601
  judgingEnd: string; // ISO 8601
  prizes: Array<{
    rank: number;
    amountWei: string;
  }>;
  tags?: string[];
  contact?: string;
  website?: string;
  rules?: string;
}

export interface SubmissionMetadata {
  title: string;
  description: string;
  team?: Array<{
    name: string;
    email?: string;
    address?: string;
  }> | string[]; // Array of team members or addresses
  repo?: string;
  demo?: string;
  video?: string;
  files?: string[] | Array<{
    name: string;
    uri: string; // ipfs:// URI
  }>; // Array of IPFS URIs or file objects
  timestamp: string; // ISO 8601
}

export interface Submission {
  submitter: string;
  submissionCID: string;
  timestamp: bigint;
}

export interface HackathonInfo {
  metadataCID: string;
  organizer: string;
  registrationEnd: bigint;
  submissionEnd: bigint;
  judgingEnd: bigint;
  prizes: bigint[];
  participantCount: bigint;
  submissionCount: bigint;
}

export type HackathonStatus = "upcoming" | "registration" | "submission" | "judging" | "ended";

