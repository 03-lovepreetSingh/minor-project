/**
 * API Route: IPFS File Upload Proxy
 * Securely handles client-side file uploads to Pinata
 * Never expose PINATA_JWT to client - this route acts as a secure proxy
 */

import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60; // 60 seconds max for large file uploads

export async function POST(request: NextRequest) {
  try {
    // Check for PINATA_JWT
    const pinataJWT = process.env.PINATA_JWT;
    
    // Debug logging (remove in production)
    console.log("PINATA_JWT check:", {
      exists: !!pinataJWT,
      length: pinataJWT?.length || 0,
      startsWith: pinataJWT?.substring(0, 10) || "N/A",
      isPlaceholder: pinataJWT === "your_pinata_jwt_token_here"
    });
    
    if (!pinataJWT || pinataJWT === "your_pinata_jwt_token_here" || pinataJWT.trim() === "") {
      console.error("PINATA_JWT is missing or not configured");
      console.error("Current value:", pinataJWT || "undefined");
      return NextResponse.json(
        { 
          error: "PINATA_JWT not configured",
          message: "Please add your Pinata JWT token to .env.local file. Get it from https://app.pinata.cloud/developers/api-keys",
          debug: {
            envExists: !!process.env.PINATA_JWT,
            valueLength: pinataJWT?.length || 0,
            isPlaceholder: pinataJWT === "your_pinata_jwt_token_here"
          }
        },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Create FormData for Pinata
    const pinataFormData = new FormData();
    const blob = new Blob([buffer], { type: file.type || "application/octet-stream" });
    pinataFormData.append("file", blob, file.name || "file");

    const metadata = JSON.stringify({
      name: file.name || "hackathon-file",
    });
    pinataFormData.append("pinataMetadata", metadata);

    const options = JSON.stringify({
      cidVersion: 0,
    });
    pinataFormData.append("pinataOptions", options);

    // Upload to Pinata
    const response = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${pinataJWT}`,
      },
      body: pinataFormData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { message: errorText || "Upload failed" };
      }
      
      // Provide helpful error messages
      if (response.status === 401) {
        return NextResponse.json(
          { 
            error: "Unauthorized - Invalid Pinata JWT",
            message: "Your PINATA_JWT token is invalid or expired. Please check your .env.local file and get a new token from https://app.pinata.cloud/developers/api-keys",
            details: errorData
          },
          { status: 401 }
        );
      }
      
      return NextResponse.json(
        { 
          error: errorData.message || "Failed to upload to Pinata",
          status: response.status,
          details: errorData
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    const ipfsUri = `ipfs://${data.IpfsHash}`;

    return NextResponse.json({
      IpfsHash: data.IpfsHash,
      ipfsUri,
    });
  } catch (error) {
    console.error("IPFS upload error:", error);
    return NextResponse.json(
      {
        error: "Upload failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

