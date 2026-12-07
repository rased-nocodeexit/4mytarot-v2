/**
 * Password Check Utility
 * Uses the HaveIBeenPwned API with k-Anonymity model to check if a password
 * has been exposed in known data breaches.
 * 
 * Privacy: Only the first 5 characters of the SHA-1 hash are sent to the API.
 * The full password never leaves the client.
 */

/**
 * Calculate SHA-1 hash of a string using Web Crypto API
 */
async function sha1(str: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest('SHA-1', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Check if a password has been exposed in known data breaches
 * using the HaveIBeenPwned API (k-Anonymity model).
 * 
 * @param password - The password to check
 * @returns The number of times the password was found in breaches (0 if not found)
 */
export async function checkPasswordBreach(password: string): Promise<number> {
  try {
    // Calculate SHA-1 hash of the password
    const hash = await sha1(password);
    const prefix = hash.slice(0, 5).toUpperCase();
    const suffix = hash.slice(5).toUpperCase();
    
    // Query the HIBP API with only the prefix (k-Anonymity)
    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: {
        'Add-Padding': 'true', // Add padding to prevent response size analysis
      },
    });
    
    if (!response.ok) {
      // If API fails, don't block registration - just return 0
      console.warn('HIBP API request failed:', response.status);
      return 0;
    }
    
    const text = await response.text();
    
    // Parse the response - each line is "SUFFIX:COUNT"
    const lines = text.split('\n');
    for (const line of lines) {
      const [hashSuffix, count] = line.trim().split(':');
      if (hashSuffix === suffix) {
        return parseInt(count, 10);
      }
    }
    
    // Password not found in breaches
    return 0;
  } catch (error) {
    // On any error, don't block registration
    console.warn('Password breach check failed:', error);
    return 0;
  }
}
