"use client";


export async function decryptUserId(encryptedUserId: string): Promise<string | null> {

  
  try {
    // Make a secure API call to decrypt on server instead
    const response = await fetch("/api/auth/decrypt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ encryptedUserId }),
      credentials: "include",
    });
    
    if (response.ok) {
      const data = await response.json();
      return data.userId;
    }
    return null;
  } catch {
    return null;
  }
}