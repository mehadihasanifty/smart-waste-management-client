import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Recycle } from "lucide-react";

type AuthFrameProps = {
  children: ReactNode;
  kicker: string;
  heading: string;
  description: string;
};

export function AuthFrame({ children, kicker, heading, description }: AuthFrameProps) {
  return (
    <main className="auth-page">
      <div className="auth-card">
        <aside className="auth-story">
          <Link href="/" className="auth-brand" aria-label="Greenloop home">
            <Image src="/greenloop-mark.svg" alt="" width={44} height={44} priority />
            <span>Greenloop<span>.</span></span>
          </Link>

          <div className="auth-story-copy">
            <p className="auth-story-kicker">GOOD THINGS GO AROUND</p>
            <h2>Waste less.<br />Live lighter.</h2>
            <p>Local collection, thoughtful sorting, and a second life for the things we use every day.</p>
          </div>

          <div className="auth-loop-card">
            <div className="auth-loop-symbol"><Recycle size={21} aria-hidden="true" /></div>
            <div>
              <strong>A simpler kind of cycle</strong>
              <p>Request · Collect · Recycle</p>
            </div>
          </div>
        </aside>

        <section className="auth-content" aria-label={heading}>
            <div className="auth-content-head">
              <p className="auth-kicker">{kicker}</p>
              <h1>{heading}</h1>
              <p>{description}</p>
            </div>
            {children}
        </section>
      </div>
    </main>
  );
}
