/**
 * Utility function to handle fallback model logic for API errors
 * Routes to fallback model when encountering 429 or 503 errors
 * Includes retry logic with exponential backoff for both primary and fallback models
 */

async function withRetry<T>(
  fn: () => Promise<T>,
  context: string = 'API call',
  maxRetries: number = 3
): Promise<T> {
  const baseDelay = 1000; // 1 second

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      const isRateLimitError = error?.status === 429 ||
                              error?.message?.includes('429') ||
                              error?.message?.includes('Rate Limit') ||
                              error?.message?.includes('rate limit');

      const isServiceUnavailable = error?.status === 503 ||
                                  error?.message?.includes('503') ||
                                  error?.message?.includes('Service Unavailable');

      if ((isRateLimitError || isServiceUnavailable) && attempt < maxRetries - 1) {
        const delay = baseDelay * Math.pow(2, attempt);
        console.log(`${context} failed with ${error?.status || 'error'}, retrying in ${delay}ms (attempt ${attempt + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }

  throw new Error('Max retries exceeded');
}

export async function withModelFallback<T>(
  primaryFn: () => Promise<T>,
  fallbackFn: () => Promise<T>,
  context: string = 'API call'
): Promise<T> {
  try {
    return await withRetry(primaryFn, `${context} (primary)`);
  } catch (error: any) {
    const isRateLimitError = error?.status === 429 ||
                            error?.message?.includes('429') ||
                            error?.message?.includes('Rate Limit') ||
                            error?.message?.includes('rate limit');

    const isServiceUnavailable = error?.status === 503 ||
                                error?.message?.includes('503') ||
                                error?.message?.includes('Service Unavailable');

    if (isRateLimitError || isServiceUnavailable) {
      console.log(`${context} (primary) failed after retries, routing to fallback model`);
      return await withRetry(fallbackFn, `${context} (fallback)`);
    }

    throw error;
  }
}
