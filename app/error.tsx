'use client';

import { PageError } from '@/components/shared/ErrorBoundary';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="bg-void">
        <PageError error={error} reset={reset} />
      </body>
    </html>
  );
}
