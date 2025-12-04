/**
 * PKCE (Proof Key for Code Exchange) utility functions for OAuth 2.0
 * Implements RFC 7636 for enhanced security in OAuth flows
 */

/**
 * Generate a cryptographically random code verifier
 * @returns A base64url-encoded random string (43-128 characters)
 */
export function generateCodeVerifier(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return base64UrlEncode(array);
}

/**
 * Generate a code challenge from a code verifier using SHA-256
 * @param verifier The code verifier string
 * @returns A base64url-encoded SHA-256 hash of the verifier
 */
export async function generateCodeChallenge(verifier: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(verifier);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return base64UrlEncode(new Uint8Array(hash));
}

/**
 * Generate a random state parameter for CSRF protection
 * @returns A base64url-encoded random string
 */
export function generateState(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return base64UrlEncode(array);
}

/**
 * Base64URL encode a Uint8Array
 * @param buffer The buffer to encode
 * @returns Base64URL-encoded string
 */
function base64UrlEncode(buffer: Uint8Array): string {
    const base64 = btoa(String.fromCharCode(...buffer));
    return base64
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=/g, '');
}
