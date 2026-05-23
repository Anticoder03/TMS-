/** Build allowed CORS origins for local dev and Vercel deployments */
export const getAllowedOrigins = () => {
  const origins = new Set();

  if (process.env.CLIENT_URL) {
    process.env.CLIENT_URL.split(',').forEach((o) => {
      const trimmed = o.trim();
      if (trimmed) origins.add(trimmed);
    });
  }

  // Vercel production & preview URLs (set automatically by Vercel)
  if (process.env.VERCEL_URL) {
    origins.add(`https://${process.env.VERCEL_URL}`);
  }
  if (process.env.VERCEL_BRANCH_URL) {
    origins.add(`https://${process.env.VERCEL_BRANCH_URL}`);
  }

  if (process.env.NODE_ENV !== 'production') {
    origins.add('http://localhost:5173');
    origins.add('http://127.0.0.1:5173');
  }

  return [...origins];
};

export const corsOptions = {
  origin(origin, callback) {
    const allowed = getAllowedOrigins();
    // Same-origin / server-to-server / Postman
    if (!origin || allowed.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS blocked: ${origin}`));
    }
  },
  credentials: true,
};
