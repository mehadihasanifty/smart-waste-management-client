"use client";

import { StatusScreen } from "@/components/status/status-screen";

export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return <StatusScreen kind="server-error" onRetry={retry} />;
}
