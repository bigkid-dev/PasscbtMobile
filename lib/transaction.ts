export async function verify(token: string, secret: string): Promise<boolean> {
  const [b64, sig] = token.split(".");
  if (!b64 || !sig) {
    console.log("Invalid token format");
    return false;
  }

  let payload;
  try {
    // Try decoding the base64 payload and parsing it as JSON
    payload = JSON.parse(atob(b64)); // Decode base64 payload
  } catch (error) {
    // Catch any errors in case of invalid base64 or malformed JSON
    console.error("Failed to decode or parse the payload:", error);
    return false;
  }

  if (!payload?.exp || Date.now() > payload.exp) {
    console.log("Token expired");
    return false; // Token is expired
  }

  console.log("Payload:", payload);

  // Recompute the signature using the base64 payload
  const encoder = new TextEncoder();
  const data = encoder.encode(b64); // Use the base64 payload (before decoding) as the data

  // Convert the secret to Uint8Array
  const keyData = encoder.encode(secret);

  // Import the secret key into the Web Crypto API
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    keyData,  // Secret key data
    { name: "HMAC", hash: { name: "SHA-256" } },
    false, // Key can only be used for signing and verification
    ["sign", "verify"]
  );

  // Compute the HMAC signature
  const expectedSigBuffer = await globalThis.crypto.subtle.sign(
    "HMAC",
    key,
    data // Use the base64 payload as the data to sign
  );

  // Convert the signature from ArrayBuffer to Base64
  const expectedSigArray = new Uint8Array(expectedSigBuffer);
  let expectedSig = btoa(String.fromCharCode(...expectedSigArray));

  // Convert from Base64 to Base64URL (replace '+' with '-', '/' with '_')
  expectedSig = expectedSig.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  console.log("Expected Signature:", expectedSig);
  console.log("Received Signature:", sig);

  // Compare the recomputed signature with the provided one
  return expectedSig === sig;
}
