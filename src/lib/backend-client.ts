export function getBackendUrl(): string | null {
  const value = process.env.KY_AI_BACKEND_URL?.trim();
  return value || null;
}

export async function postToBackend<TResponse>(
  path: string,
  body: unknown
): Promise<TResponse | null> {
  const baseUrl = getBackendUrl();
  if (!baseUrl) {
    return null;
  }

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as TResponse;
  } catch {
    // The browser-safe TypeScript engine is the fallback when the optional
    // Python service is not running or cannot be reached.
    return null;
  }
}

export async function postFormToBackend<TResponse>(
  path: string,
  body: FormData
): Promise<TResponse | null> {
  const baseUrl = getBackendUrl();
  if (!baseUrl) {
    return null;
  }

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method: "POST",
      body,
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as TResponse;
  } catch {
    return null;
  }
}
