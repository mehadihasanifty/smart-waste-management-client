"use client";

import { StatusScreen } from "@/components/status/status-screen";

export default function GlobalError({ retry }: { error: Error; retry: () => void }) {
  return (
    <html lang="en">
      <body><StatusScreen kind="server-error" onRetry={retry} /></body>
    </html>
  );
}
