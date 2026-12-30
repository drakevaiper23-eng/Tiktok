import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';

const TIKTOK_USERNAME_RE = /^[a-zA-Z0-9._]{1,24}$/;

const ALLOWED_AVATAR_HOST_SUFFIXES = [
  '.tiktokcdn.com',
  '.tiktokcdn-us.com',
  '.tiktokcdn-eu.com',
  '.muscdn.com',
  '.ibytedtos.com',
  '.byteoversea.com',
  '.ttwstatic.com',
  '.tiktokv.com',
];

const BROWSER_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

interface CachedUser {
  expiresAt: number;
  payload: {
    found: boolean;
    status: number;
    user?: {
      username: string;
      displayName: string;
      followerCount: number;
      followingCount: number;
      verified: boolean;
      avatarUrl: string;
    };
    error?: string;
  };
}

const userCache = new Map<string, CachedUser>();
const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

function isAllowedAvatarUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password || parsed.port) return null;

    const host = parsed.hostname.toLowerCase();
    // Reject IP literals and localhost explicitly
    if (
      host === 'localhost' ||
      /^\d{1,3}(\.\d{1,3}){3}$/.test(host) ||
      host.includes(':')
    ) {
      return null;
    }

    const allowed = ALLOWED_AVATAR_HOST_SUFFIXES.some(
      (suffix) => host.endsWith(suffix) && host.length > suffix.length
    );
    return allowed ? parsed : null;
  } catch {
    return null;
  }
}

function parseTikTokUserFromHtml(html: string, requestedUsername: string) {
  const rehydrationMatch = html.match(
    /<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/
  );

  if (rehydrationMatch?.[1]) {
    try {
      const parsed = JSON.parse(rehydrationMatch[1]);
      const detail = parsed?.__DEFAULT_SCOPE__?.['webapp.user-detail'];
      if (detail) {
        const user = detail?.userInfo?.user;
        const stats = detail?.userInfo?.stats || detail?.userInfo?.statsV2;
        if (detail.statusCode === 0 && user?.uniqueId) {
          const rawAvatar =
            user.avatarLarger || user.avatarMedium || user.avatarThumb || '';
          const avatarUrl =
            rawAvatar && isAllowedAvatarUrl(rawAvatar)
              ? `/api/tiktok-avatar?url=${encodeURIComponent(rawAvatar)}`
              : '';
          return {
            found: true as const,
            user: {
              username: String(user.uniqueId),
              displayName: String(user.nickname || user.uniqueId),
              followerCount: Number(stats?.followerCount ?? 0) || 0,
              followingCount: Number(stats?.followingCount ?? 0) || 0,
              verified: Boolean(user.verified),
              avatarUrl,
            },
          };
        }
        if (detail.statusCode === 10202 || detail.statusCode === 10221) {
          return { found: false as const, notFound: true as const };
        }
      }
    } catch {
      // Fall through to SIGI_STATE fallback
    }
  }

  const sigiMatch = html.match(
    /<script id="SIGI_STATE"[^>]*>([\s\S]*?)<\/script>/
  );
  if (sigiMatch?.[1]) {
    try {
      const sigi = JSON.parse(sigiMatch[1]);
      const users = sigi?.UserModule?.users || {};
      const statsMap = sigi?.UserModule?.stats || {};
      const key =
        Object.keys(users).find(
          (k) => k.toLowerCase() === requestedUsername.toLowerCase()
        ) || Object.keys(users)[0];
      if (key && users[key]) {
        const user = users[key];
        const stats = statsMap[key] || {};
        const rawAvatar =
          user.avatarLarger || user.avatarMedium || user.avatarThumb || '';
        const avatarUrl =
          rawAvatar && isAllowedAvatarUrl(rawAvatar)
            ? `/api/tiktok-avatar?url=${encodeURIComponent(rawAvatar)}`
            : '';
        return {
          found: true as const,
          user: {
            username: String(user.uniqueId || requestedUsername),
            displayName: String(user.nickname || user.uniqueId || requestedUsername),
            followerCount: Number(stats.followerCount ?? 0) || 0,
            followingCount: Number(stats.followingCount ?? 0) || 0,
            verified: Boolean(user.verified),
            avatarUrl,
          },
        };
      }
    } catch {
      // Ignore parse error
    }
  }

  return { found: false as const, notFound: false as const };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  const ALLOWED_CAPACITOR_ORIGINS = new Set([
    'https://localhost',
    'capacitor://localhost',
    'http://localhost',
  ]);

  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && ALLOWED_CAPACITOR_ORIGINS.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    }
    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }
    next();
  });

  app.get('/api/tiktok-user', async (req, res) => {
    const raw = typeof req.query.username === 'string' ? req.query.username : '';
    const cleaned = raw.trim().replace(/^@+/, '');

    if (!cleaned || !TIKTOK_USERNAME_RE.test(cleaned)) {
      return res.status(400).json({
        found: false,
        error: 'Enter a valid TikTok username.',
      });
    }

    const cacheKey = cleaned.toLowerCase();
    const cached = userCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return res.status(cached.payload.status).json(cached.payload);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    try {
      const targetUrl = `https://www.tiktok.com/@${encodeURIComponent(cleaned)}`;
      const response = await fetch(targetUrl, {
        signal: controller.signal,
        headers: {
          'User-Agent': BROWSER_USER_AGENT,
          Accept:
            'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });

      if (response.status === 404) {
        const payload = {
          found: false,
          status: 404,
          error: 'User not found on TikTok.',
        };
        userCache.set(cacheKey, { expiresAt: Date.now() + 60_000, payload });
        return res.status(404).json(payload);
      }

      const html = await response.text();
      const parsed = parseTikTokUserFromHtml(html, cleaned);

      if (parsed.found) {
        const payload = {
          found: true,
          status: 200,
          user: parsed.user,
        };
        userCache.set(cacheKey, {
          expiresAt: Date.now() + CACHE_TTL_MS,
          payload,
        });
        return res.json({ found: true, user: parsed.user });
      }

      if (parsed.notFound) {
        const payload = {
          found: false,
          status: 404,
          error: 'User not found on TikTok.',
        };
        userCache.set(cacheKey, { expiresAt: Date.now() + 60_000, payload });
        return res.status(404).json({
          found: false,
          error: 'User not found on TikTok.',
        });
      }

      return res.status(502).json({
        found: false,
        error: 'Could not reach TikTok.',
      });
    } catch {
      return res.status(502).json({
        found: false,
        error: 'Could not reach TikTok.',
      });
    } finally {
      clearTimeout(timeoutId);
    }
  });

  app.get('/api/tiktok-avatar', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const validated = isAllowedAvatarUrl(rawUrl);

    if (!validated) {
      return res.status(400).send('Invalid avatar URL');
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    try {
      const upstream = await fetch(validated.toString(), {
        signal: controller.signal,
        redirect: 'error',
        headers: {
          'User-Agent': BROWSER_USER_AGENT,
          Referer: 'https://www.tiktok.com/',
        },
      });

      if (!upstream.ok) {
        return res.status(502).send('Failed to fetch avatar');
      }

      const contentType = upstream.headers.get('content-type') || '';
      if (!contentType.toLowerCase().startsWith('image/')) {
        return res.status(400).send('Unsupported content type');
      }

      const contentLength = Number(upstream.headers.get('content-length') || 0);
      if (contentLength > MAX_AVATAR_BYTES) {
        return res.status(413).send('Avatar too large');
      }

      const buffer = Buffer.from(await upstream.arrayBuffer());
      if (buffer.byteLength > MAX_AVATAR_BYTES) {
        return res.status(413).send('Avatar too large');
      }

      res.setHeader('Content-Type', contentType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.send(buffer);
    } catch {
      return res.status(502).send('Avatar fetch error');
    } finally {
      clearTimeout(timeoutId);
    }
  });

  const httpServer = http.createServer(app);
  const isDev = process.env.NODE_ENV === 'development';
  const distDir = path.resolve(import.meta.dirname, 'dist');

  if (!isDev && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Exchange Coins server running at http://0.0.0.0:${port}`);
  });
}

startServer();
