type RequestModel = {
  params?: object;
  headers?: Record<string, string>;
  signal?: AbortSignal;
};

type RequestWithBodyModel = RequestModel & {
  body?: object | FormData;
};

type RequestWithMethodModel = RequestWithBodyModel & {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
};

export type FetchConfig = {
  baseUrl: string;
  getToken: () => Promise<string | null>;
  onUnauthorized?: () => void;
};

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String((error as { message: unknown }).message);
  }
  return String(error);
}

const makeRequest = async (
  baseUrl: string,
  resource: string,
  request: RequestWithMethodModel,
  getToken: () => Promise<string | null>,
): Promise<unknown> => {
  const requestUrl = request?.params
    ? `${baseUrl}${resource}${request.params}`
    : `${baseUrl}${resource}`;

  let token: string | null = null;
  try {
    token = await getToken();
  } catch (error) {
    console.warn(getErrorMessage(error));
  }

  const headers: Record<string, string> = {
    ...request.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const fetchInit: RequestInit = {
    method: request.method,
    headers,
    credentials: 'include',
    signal: request.signal,
  };

  if (request?.body) {
    if (request.body instanceof FormData) {
      fetchInit.body = request.body;
    } else {
      fetchInit.body = JSON.stringify(request.body);
      (fetchInit.headers as Record<string, string>)['Content-Type'] =
        'application/json';
    }
  }

  const response: Response = await fetch(requestUrl, fetchInit);

  if (!response.ok) {
    const contentType = response.headers.get('content-type');
    const errResult =
      contentType &&
      (contentType.indexOf('application/problem+json') !== -1 ||
        contentType.indexOf('application/json') !== -1)
        ? await response.json()
        : response;

    if (
      errResult &&
      typeof errResult === 'object' &&
      'error' in errResult
    ) {
      console.error((errResult as { error: unknown }).error);
    }

    throw errResult;
  }

  // 204 No Content - no body
  if (response.status === 204) {
    return undefined;
  }

  const contentType = response.headers.get('content-type');
  const contentDisposition = response.headers.get('content-disposition');

  if (
    contentType &&
    (contentType.indexOf('application/json') !== -1 ||
      contentType.indexOf('text/plain') !== -1 ||
      contentType.indexOf('text/html') !== -1)
  ) {
    return response.json();
  }
  if (contentDisposition?.indexOf('attachment') !== -1) {
    return response.blob();
  }
  return response;
};

export function useFetch(config: FetchConfig) {
  const { baseUrl, getToken, onUnauthorized } = config;

  const handleFetch = async (
    url: string,
    request: RequestWithMethodModel,
  ): Promise<unknown> => {
    try {
      return await makeRequest(baseUrl, url, request, getToken);
    } catch (error) {
      const statusCode =
        error &&
        typeof error === 'object' &&
        'statusCode' in error &&
        typeof (error as { statusCode: unknown }).statusCode === 'number'
          ? (error as { statusCode: number }).statusCode
          : (error as Response)?.status;

      if (statusCode === 401 && onUnauthorized) {
        onUnauthorized();
      }

      console.error('Error fetching data:', error);
      throw error;
    }
  };

  return {
    get: async <T>(url: string, request?: RequestModel): Promise<T> => {
      return handleFetch(url, { ...request, method: 'GET' }) as Promise<T>;
    },
    post: async <T>(
      url: string,
      request?: RequestWithBodyModel,
    ): Promise<T> => {
      return handleFetch(url, { ...request, method: 'POST' }) as Promise<T>;
    },
    put: async <T>(
      url: string,
      request?: RequestWithBodyModel,
    ): Promise<T> => {
      return handleFetch(url, { ...request, method: 'PUT' }) as Promise<T>;
    },
    patch: async <T>(
      url: string,
      request?: RequestWithBodyModel,
    ): Promise<T> => {
      return handleFetch(url, { ...request, method: 'PATCH' }) as Promise<T>;
    },
    delete: async <T>(
      url: string,
      request?: RequestWithBodyModel,
    ): Promise<T> => {
      return handleFetch(url, { ...request, method: 'DELETE' }) as Promise<T>;
    },
  };
}
