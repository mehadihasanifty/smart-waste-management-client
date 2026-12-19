"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import { apiFetch } from "@/lib/api-client";

type Notice = {
  id: string;
  title: string;
  message: string;
  href?: string;
  requestNumber?: string;
  isRead: boolean;
  createdAt?: string;
};

export function NotificationCenter() {
  const router = useRouter();
  const [items, setItems] = useState<Notice[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void apiFetch("/api/notifications", { signal: controller.signal })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error("Notifications unavailable");
        if (!controller.signal.aborted) {
          setItems(Array.isArray(payload.notifications) ? payload.notifications : []);
          setLoadError("");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadError("Notifications could not be loaded. Please try again.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    const timer = window.setTimeout(() => setRefreshKey((value) => value + 1), 45_000);
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [refreshKey]);

  async function openNotice(item: Notice) {
    if (!item.isRead) {
      try {
        const response = await apiFetch(`/api/notifications/${encodeURIComponent(item.id)}/read`, { method: "PATCH" });
        if (response.ok) setItems((current) => current.map((notice) => notice.id === item.id ? { ...notice, isRead: true } : notice));
      } catch {
        // Navigation should still work if marking as read fails.
      }
    }
    setOpen(false);
    if (item.href) router.push(item.href);
  }

  const unread = items.filter((item) => !item.isRead).length;
  return (
    <div className="notification-center">
      <button className="notification-trigger" type="button" aria-label={`${unread} unread notifications`} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <Bell size={19} aria-hidden="true" />
        {unread > 0 && <span className="notification-count">{unread > 99 ? "99+" : unread}</span>}
      </button>
      {open && <>
        <button className="notification-dismiss" aria-label="Close notifications" onClick={() => setOpen(false)} />
        <section className="notification-panel" aria-label="Notifications">
          <header><div><strong>Notifications</strong><span>{unread ? `${unread} unread` : "You're all caught up"}</span></div><CheckCheck size={18} aria-hidden="true" /></header>
          <div className="notification-list">
            {loading ? <p className="notification-empty" role="status">Loading notifications…</p> : loadError ? (
              <div className="notification-empty" role="alert">
                <p>{loadError}</p>
                <button type="button" onClick={() => { setLoading(true); setRefreshKey((value) => value + 1); }}>Try again</button>
              </div>
            ) : items.length === 0 ? <p className="notification-empty">Updates about your collection requests will appear here.</p> : items.map((item) => (
              <button key={item.id} className={`notification-item${item.isRead ? " is-read" : ""}`} onClick={() => void openNotice(item)}>
                <span className="notification-unread-dot" />
                <span><strong>{item.title}</strong><small>{item.message}</small><small className="notification-date">{item.requestNumber ? `${item.requestNumber} · ` : ""}{item.createdAt ? new Date(item.createdAt).toLocaleString() : ""}</small></span>
              </button>
            ))}
          </div>
        </section>
      </>}
    </div>
  );
}
