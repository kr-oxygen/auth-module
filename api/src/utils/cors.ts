export const buildCorsOptions = (allowedOrigins?: string) => {
  const whitelist = new Set<string | undefined>([
    'http://localhost:5000',
    undefined,
  ]);

  if (allowedOrigins) {
    allowedOrigins
      .split(',')
      .map((o) => o.trim())
      .forEach((o) => whitelist.add(o.trim()));
  }

  return {
    origin(
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) {
      if (whitelist.has(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  };
};
