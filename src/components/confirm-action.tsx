"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";

type ConfirmOptions = { title: string; description: string; confirmLabel?: string; destructive?: boolean };
type PendingConfirm = ConfirmOptions & { resolve: (value: boolean) => void };
const ConfirmContext = createContext<((options: ConfirmOptions) => Promise<boolean>) | null>(null);

export function ConfirmActionProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<PendingConfirm | null>(null);
  const pendingRef = useRef<PendingConfirm | null>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const confirm = useCallback((options: ConfirmOptions) => new Promise<boolean>((resolve) => {
    const next = { ...options, resolve };
    pendingRef.current = next;
    setPending(next);
  }), []);
  const finish = useCallback((accepted: boolean) => {
    pendingRef.current?.resolve(accepted);
    pendingRef.current = null;
    setPending(null);
  }, []);
  useEffect(() => {
    if (!pending) return;
    cancelButton.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") finish(false); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finish, pending]);

  return <ConfirmContext.Provider value={confirm}>{children}{pending && <div className="confirm-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) finish(false); }}><section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-action-title" aria-describedby="confirm-action-description"><span className="confirm-dialog-icon"><AlertTriangle size={22} aria-hidden="true" /></span><h2 id="confirm-action-title">{pending.title}</h2><p id="confirm-action-description">{pending.description}</p><footer><button ref={cancelButton} type="button" className="confirm-dialog-cancel" onClick={() => finish(false)}>Keep it</button><button type="button" className={pending.destructive === false ? "confirm-dialog-accept" : "confirm-dialog-accept is-danger"} onClick={() => finish(true)}>{pending.confirmLabel || "Confirm"}</button></footer></section></div>}</ConfirmContext.Provider>;
}

export function useConfirmAction() {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error("useConfirmAction must be used inside ConfirmActionProvider.");
  return confirm;
}
