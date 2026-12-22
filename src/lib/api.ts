/**
 * Safely parses a fetch Response as JSON.
 * Prevents "Unexpected token 'T', 'The page c...' is not valid JSON"
 * when a host returns a plain-text or HTML 404/502 page instead of JSON.
 */
export async function parseJsonSafe<T = Record<string, unknown>>(res: Response): Promise<T | null> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return null;
  }
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function readApiResponse<T = Record<string, any>>(
  res: Response,
  fallbackError = 'Máy chủ API chưa phản hồi dữ liệu JSON hợp lệ.'
): Promise<T> {
  const data = await parseJsonSafe<T & { error?: string }>(res);
  if (!res.ok) {
    throw new Error(data?.error || (res.status === 404 ? 'Không tìm thấy endpoint API trên máy chủ.' : fallbackError));
  }
  if (!data) {
    throw new Error(fallbackError);
  }
  return data;
}
