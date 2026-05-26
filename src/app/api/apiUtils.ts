/**
 * Parse a fetch Response as JSON safely.
 * If the body is not JSON (e.g. HTML error page from a 500),
 * throw a human-readable error instead of a cryptic parse error.
 */
export async function safeJson(response: Response): Promise<any> {
    const text = await response.text();
    try {
        return JSON.parse(text);
    } catch {
        if (response.status >= 500) {
            throw new Error('Server error. Please try again later.');
        }
        throw new Error(`Unexpected response (HTTP ${response.status}).`);
    }
}
