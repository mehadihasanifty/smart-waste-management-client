"use client";

import { useCallback, useEffect, useState } from "react";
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

  const load = useCallback(async () => {
    try {
      const response = await apiFetch("/api/notifications");
      const payload = await response.json();
      if (response.ok) setItems(Array.isArray(payload.notifications) ? payload.notifications : []);
    } catch {
      // Keep the navbar usable when notifications are temporarily unavailable.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 45_000);
    return () => window.clearInterval(timer);
  }, [load]);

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
            {loading ? <p className="notification-empty">Loading notifications…</p> : items.length === 0 ? <p className="notification-empty">Updates about your collection requests will appear here.</p> : items.map((item) => (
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
