'use client';

import React from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-[#FAF8F5] text-[#320500] p-6 font-sans">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-[#320500]/15 shadow-lg text-center space-y-4">
          <h2 className="text-xl font-bold">Page Reload Required</h2>
          <p className="text-sm text-[#320500]/75">
            {error?.message || 'A temporary error occurred while rendering this page.'}
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="px-6 py-2.5 rounded-full bg-[#320500] text-[#E8B984] text-sm font-bold cursor-pointer"
          >
            Reload Page
          </button>
        </div>
      </body>
    </html>
  );
}
