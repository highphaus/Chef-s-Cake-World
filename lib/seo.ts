import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import type { Metadata } from 'next';

export const PRIMARY_SITE_URL = 'https://www.chefscakeworld.com';

/** Resolves the single canonical WWW domain, ignoring preview .vercel.app or apex overrides. */
export function getCanonicalSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '');
  if (
    configured &&
    !configured.includes('vercel.app') &&
    configured !== 'https://chefscakeworld.com' &&
    configured !== 'http://chefscakeworld.com'
  ) {
    return configured;
  }
  return PRIMARY_SITE_URL;
}

export const NOINDEX_METADATA: Metadata = {
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

/** Returns the real modification date of workspace files using git commit time or filesystem mtime. */
export function getRealLastModified(relativePaths: string[]): Date {
  let latestMs = 0;

  for (const relPath of relativePaths) {
    const absPath = path.join(/*turbopackIgnore: true*/ process.cwd(), relPath);
    if (!fs.existsSync(absPath)) continue;

    try {
      const iso = execFileSync('git', ['log', '-1', '--format=%cI', '--', relPath], {
        cwd: process.cwd(),
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim();
      if (iso) {
        const parsed = Date.parse(iso);
        if (!Number.isNaN(parsed) && parsed > latestMs) {
          latestMs = parsed;
          continue;
        }
      }
    } catch {
      // Fallback to filesystem mtime when git metadata is unavailable
    }

    try {
      const stat = fs.statSync(absPath);
      if (stat.mtimeMs > latestMs) {
        latestMs = stat.mtimeMs;
      }
    } catch {
      // Ignore unreadable paths
    }
  }

  const nowMs = Date.now();
  if (latestMs > 0) {
    return new Date(Math.min(latestMs, nowMs));
  }
  return new Date('2026-12-24T00:00:00Z');
}
