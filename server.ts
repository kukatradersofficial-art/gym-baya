import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import express, {type Request, type Response} from 'express';
import {GoogleGenAI, Type} from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const SIGNING_SECRET =
  process.env.REVIEW_RECEIPT_SECRET || crypto.randomBytes(32).toString('hex');

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/heic',
  'image/heif',
]);

// Known screenshot hash from our own website gallery to block re-uploading existing proof
const BLOCKED_SCREENSHOT_HASHES = new Set<string>();
const GALLERY_PROOF_PATH = path.resolve(
  import.meta.dirname,
  'public/assets/aistudio/Screenshot_2026-12-04_161505_b36d66d3.png'
);

try {
  if (fs.existsSync(GALLERY_PROOF_PATH)) {
    const buf = fs.readFileSync(GALLERY_PROOF_PATH);
    BLOCKED_SCREENSHOT_HASHES.add(crypto.createHash('sha256').update(buf).digest('hex'));
  }
} catch {
  // Non-fatal if static sample asset is absent
}

// Track recently verified review hashes in memory so identical screenshots aren't reused repeatedly
const verifiedScreenshotHashes = new Map<string, string>();

function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

function namesMatch(expectedName: string, detectedName: string): boolean {
  const expectedTokens = normalizeWords(expectedName);
  const detectedTokens = normalizeWords(detectedName);
  if (expectedTokens.length === 0 || detectedTokens.length === 0) return false;

  const matched = expectedTokens.filter((token) =>
    detectedTokens.some(
      (det) => det === token || (token.length >= 3 && det.includes(token)) || (det.length >= 3 && token.includes(det))
    )
  );
  return matched.length >= 1;
}

function reviewTextsMatch(expectedReview: string, detectedReview: string): boolean {
  const expectedWords = new Set(normalizeWords(expectedReview).filter((w) => w.length >= 3));
  const detectedWords = new Set(normalizeWords(detectedReview).filter((w) => w.length >= 3));

  if (expectedWords.size < 4 || detectedWords.size < 4) return false;

  let overlap = 0;
  for (const w of expectedWords) {
    if (detectedWords.has(w)) {
      overlap += 1;
    }
  }

  const ratio = overlap / Math.min(expectedWords.size, detectedWords.size);
  return overlap >= 3 && ratio >= 0.3;
}

interface GeminiReviewAuditResult {
  isGoogleMapsReviewUi: boolean;
  isMaxFitnessOrGymReview: boolean;
  starRatingDetected: number;
  detectedAuthorName: string;
  detectedReviewText: string;
  hasAtLeastTwoLines: boolean;
  confidenceScore: number;
  rejectionReason: string;
}

async function createServer() {
  const app = express();
  app.use(express.json({limit: '10mb'}));

  app.post('/api/verify-review-screenshot', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          verified: false,
          error:
            'Server verification service is unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.',
        });
        return;
      }

      const body = req.body as {
        imageBase64?: unknown;
        mimeType?: unknown;
        expectedName?: unknown;
        expectedReviewText?: unknown;
      };

      const rawBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
      const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
      const expectedName = typeof body.expectedName === 'string' ? body.expectedName.trim() : '';
      const expectedReviewText =
        typeof body.expectedReviewText === 'string' ? body.expectedReviewText.trim() : '';

      if (!rawBase64 || !mimeType || !ALLOWED_MIME_TYPES.has(mimeType)) {
        res.status(400).json({
          verified: false,
          error: 'Please upload a valid PNG, JPG, WEBP, or HEIC screenshot image.',
        });
        return;
      }

      if (expectedName.length < 2 || expectedReviewText.length < 40) {
        res.status(400).json({
          verified: false,
          error:
            'Enter your Google Profile Name and your full 2+ line review text before verifying your screenshot.',
        });
        return;
      }

      const cleanBase64 = rawBase64.includes(',') ? rawBase64.split(',')[1] ?? '' : rawBase64;
      const imageBuffer = Buffer.from(cleanBase64, 'base64');

      if (imageBuffer.length < 2048 || imageBuffer.length > 6 * 1024 * 1024) {
        res.status(400).json({
          verified: false,
          error: 'Screenshot file size must be between 2 KB and 6 MB.',
        });
        return;
      }

      const imageHash = crypto.createHash('sha256').update(imageBuffer).digest('hex');

      if (BLOCKED_SCREENSHOT_HASHES.has(imageHash)) {
        res.status(200).json({
          verified: false,
          reason:
            'That screenshot is already featured on our website. Please upload a screenshot of your own newly posted Google Maps review.',
        });
        return;
      }

      const cacheKey = crypto
        .createHash('sha256')
        .update(`${imageHash}|${expectedName.toLowerCase()}|${normalizeWords(expectedReviewText).join(' ')}`)
        .digest('hex');

      const existingReceipt = verifiedScreenshotHashes.get(cacheKey);
      if (existingReceipt) {
        res.status(200).json({
          verified: true,
          verificationId: existingReceipt,
          reason: 'Screenshot already verified for this session.',
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const prompt = [
        'You are a strict Google Maps review screenshot auditor for MAX FITNESS HIRIYUR (gym in Hiriyur, Karnataka).',
        'Inspect the attached image carefully and reject any fake, blank, selfie, gym-equipment photo, meme, WhatsApp chat screenshot, or edited text card that is NOT a genuine Google Maps review screenshot.',
        `The user claims their Google Profile Name is "${expectedName}" and their review text is "${expectedReviewText}".`,
        'Rules:',
        '1. isGoogleMapsReviewUi must be true ONLY if the image clearly shows Google Maps review UI (Google star icons, reviewer name/profile photo, review timestamp or Google badge, and review text — NOT a camera photo, selfie, meme, or website form).',
        '2. isMaxFitnessOrGymReview must be false if the screenshot clearly displays a DIFFERENT unrelated business name (like a restaurant, hospital, clothing store, etc.) or unrelated topic; true if it shows MAX FITNESS HIRIYUR or gym/workout feedback consistent with a gym review card.',
        '3. starRatingDetected: exact integer count (0 to 5) of filled golden/yellow stars visible on the review card (0 if no review stars visible).',
        '4. detectedAuthorName: exact name printed as the reviewer in the screenshot (or empty string if none).',
        '5. detectedReviewText: exact verbatim review body text visible in the screenshot (or empty string if none).',
        '6. hasAtLeastTwoLines: true ONLY if the visible review text inside the screenshot spans at least 2 meaningful lines / at least 10 real words praising the gym.',
        '7. rejectionReason: concise user-friendly reason if any requirement fails, else empty string.',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType === 'image/jpg' ? 'image/jpeg' : mimeType,
                data: cleanBase64,
              },
            },
            {text: prompt},
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isGoogleMapsReviewUi: {type: Type.BOOLEAN},
              isMaxFitnessOrGymReview: {type: Type.BOOLEAN},
              starRatingDetected: {type: Type.INTEGER},
              detectedAuthorName: {type: Type.STRING},
              detectedReviewText: {type: Type.STRING},
              hasAtLeastTwoLines: {type: Type.BOOLEAN},
              confidenceScore: {type: Type.NUMBER},
              rejectionReason: {type: Type.STRING},
            },
            required: [
              'isGoogleMapsReviewUi',
              'isMaxFitnessOrGymReview',
              'starRatingDetected',
              'detectedAuthorName',
              'detectedReviewText',
              'hasAtLeastTwoLines',
              'confidenceScore',
              'rejectionReason',
            ],
          },
        },
      });

      const rawJson = (response.text ?? '{}')
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      let parsedAudit: Partial<GeminiReviewAuditResult>;
      try {
        parsedAudit = JSON.parse(rawJson) as Partial<GeminiReviewAuditResult>;
      } catch {
        res.status(502).json({
          verified: false,
          error: 'Could not interpret verification response cleanly. Please try again with a clearer screenshot.',
        });
        return;
      }

      const detectedAuthorName =
        typeof parsedAudit.detectedAuthorName === 'string'
          ? parsedAudit.detectedAuthorName.trim()
          : '';
      const detectedReviewText =
        typeof parsedAudit.detectedReviewText === 'string'
          ? parsedAudit.detectedReviewText.trim()
          : '';
      const starRatingDetected = Number(parsedAudit.starRatingDetected ?? 0);
      const rejectionReason =
        typeof parsedAudit.rejectionReason === 'string' ? parsedAudit.rejectionReason.trim() : '';

      if (!parsedAudit.isGoogleMapsReviewUi) {
        res.status(200).json({
          verified: false,
          reason:
            rejectionReason ||
            'The uploaded photo is not a Google Maps review screenshot. Please take a clear screenshot of your posted review on Google Maps.',
          detected: {
            starRatingDetected,
            detectedAuthorName,
          },
        });
        return;
      }

      if (!parsedAudit.isMaxFitnessOrGymReview) {
        res.status(200).json({
          verified: false,
          reason:
            rejectionReason ||
            'This screenshot appears to be for a different business. Please post your review on MAX FITNESS HIRIYUR on Google Maps.',
        });
        return;
      }

      if (starRatingDetected !== 5) {
        res.status(200).json({
          verified: false,
          reason: `Detected ${starRatingDetected}★ in screenshot. A full 5-star Google Maps review is required for the discount.`,
        });
        return;
      }

      if (!parsedAudit.hasAtLeastTwoLines || detectedReviewText.length < 40) {
        res.status(200).json({
          verified: false,
          reason:
            'Your review visible inside the screenshot must be at least 2 full lines long.',
        });
        return;
      }

      if (!namesMatch(expectedName, detectedAuthorName)) {
        res.status(200).json({
          verified: false,
          reason: detectedAuthorName
            ? `Screenshot shows reviewer "${detectedAuthorName}", which does not match your entered name "${expectedName}".`
            : 'Could not read your Google Profile Name clearly in the screenshot. Make sure your name and 5 stars are visible.',
        });
        return;
      }

      if (!reviewTextsMatch(expectedReviewText, detectedReviewText)) {
        res.status(200).json({
          verified: false,
          reason:
            'The review text pasted above does not match the review text visible inside your Google Maps screenshot.',
        });
        return;
      }

      const audit = {
        detectedAuthorName,
        starRatingDetected,
        hasAtLeastTwoLines: Boolean(parsedAudit.hasAtLeastTwoLines),
      };

      const hmac = crypto
        .createHmac('sha256', SIGNING_SECRET)
        .update(`${imageHash}:${expectedName.toLowerCase()}:${Date.now()}`)
        .digest('hex')
        .slice(0, 8)
        .toUpperCase();

      const verificationId = `MFH-5STAR-${hmac}`;
      verifiedScreenshotHashes.set(cacheKey, verificationId);

      res.status(200).json({
        verified: true,
        verificationId,
        detected: {
          authorName: audit.detectedAuthorName,
          starRating: audit.starRatingDetected,
          hasAtLeastTwoLines: audit.hasAtLeastTwoLines,
        },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to verify screenshot right now.';
      console.error('Review screenshot verification failed:', msg);
      res.status(500).json({
        verified: false,
        error:
          msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')
            ? 'Verification failed due to an invalid or unpermitted GEMINI_API_KEY in Settings > Secrets.'
            : msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')
              ? 'Verification limit temporarily reached. Please wait a moment and try again.'
              : 'Could not verify the screenshot right now. Please try again with a clear screenshot.',
      });
    }
  });

  // Serve static image assets with explicit modern MIME types (.avif/.webp) and immutable browser caching.
  // Express 4's bundled mime table omits .avif and falls back to application/octet-stream, which breaks
  // <source type="image/avif"> under Safari, mobile WebViews, and X-Content-Type-Options: nosniff proxies.
  const IMAGE_MIME_BY_EXT: Record<string, string> = {
    '.avif': 'image/avif',
    '.webp': 'image/webp',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.svg': 'image/svg+xml; charset=utf-8',
  };

  const applyImageMimeHeader = (res: Response, filePath: string) => {
    const ext = path.extname(filePath).toLowerCase();
    const mime = IMAGE_MIME_BY_EXT[ext];
    if (mime) {
      res.setHeader('Content-Type', mime);
    }
  };

  const staticAssetsRoot = IS_PRODUCTION
    ? path.resolve(import.meta.dirname, 'dist', 'assets')
    : path.resolve(import.meta.dirname, 'public', 'assets');

  app.use(
    '/assets/optimized',
    express.static(path.join(staticAssetsRoot, 'optimized'), {
      maxAge: '365d',
      immutable: true,
      etag: true,
      lastModified: true,
      setHeaders: applyImageMimeHeader,
    })
  );
  app.use(
    '/assets/aistudio',
    express.static(path.join(staticAssetsRoot, 'aistudio'), {
      maxAge: '30d',
      etag: true,
      lastModified: true,
      setHeaders: applyImageMimeHeader,
    })
  );

  const httpServer = http.createServer(app);

  if (!IS_PRODUCTION) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: {server: httpServer},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    const COMPRESSIBLE_TYPES: Record<string, string> = {
      '.html': 'text/html; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8',
      '.mjs': 'application/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.svg': 'image/svg+xml; charset=utf-8',
      '.json': 'application/json; charset=utf-8',
    };
    const compressedCache = new Map<string, Buffer>();

    app.use((req: Request, res: Response, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      const reqPath = req.path === '/' ? '/index.html' : req.path;
      const ext = path.extname(reqPath).toLowerCase();
      const contentType = COMPRESSIBLE_TYPES[ext];
      if (!contentType) return next();

      const resolved = path.resolve(distDir, '.' + reqPath);
      if (!resolved.startsWith(distDir) || !fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
        return next();
      }

      const acceptEncoding = String(req.headers['accept-encoding'] || '');
      const encoding = acceptEncoding.includes('br')
        ? 'br'
        : acceptEncoding.includes('gzip')
          ? 'gzip'
          : 'identity';

      const cacheKey = `${resolved}:${encoding}`;
      let payload = compressedCache.get(cacheKey);
      if (!payload) {
        const raw = fs.readFileSync(resolved);
        if (encoding === 'br') {
          payload = zlib.brotliCompressSync(raw, {
            params: {[zlib.constants.BROTLI_PARAM_QUALITY]: 5},
          });
        } else if (encoding === 'gzip') {
          payload = zlib.gzipSync(raw, {level: 6});
        } else {
          payload = raw;
        }
        if (compressedCache.size < 120) {
          compressedCache.set(cacheKey, payload);
        }
      }

      res.setHeader('Content-Type', contentType);
      res.setHeader('Vary', 'Accept-Encoding');
      if (encoding !== 'identity') {
        res.setHeader('Content-Encoding', encoding);
      }
      if (reqPath.startsWith('/assets/') && ext !== '.html') {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      }
      res.setHeader('Content-Length', String(payload.length));
      if (req.method === 'HEAD') {
        res.status(200).end();
      } else {
        res.status(200).send(payload);
      }
    });

    app.use(
      express.static(distDir, {
        maxAge: '1h',
        etag: true,
        setHeaders: applyImageMimeHeader,
      })
    );
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`MAX FITNESS HIRIYUR server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
