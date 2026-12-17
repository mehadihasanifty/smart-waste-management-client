import Link from "next/link";
import { ArrowUpRight, Check, MapPin, PackageCheck } from "lucide-react";

const preparationTips = [
  "Separate the materials you want collected.",
  "Keep the pickup area clear and accessible.",
  "Add clear location details to your request.",
];

export function PickupPreparationSection() {
  return (
    <section className="preparation-section" aria-labelledby="preparation-title">
      <div className="preparation-shell">
        <div className="preparation-copy">
          <span className="preparation-kicker"><PackageCheck size={15} aria-hidden="true" /> READY WHEN YOU ARE</span>
          <h2 id="preparation-title">A little preparation<br />makes pickup smoother.</h2>
          <p>Sort what you can, choose a clear collection spot, and share the details your operator needs.</p>
          <Link href="/register" className="preparation-cta">Request a pickup <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>

        <div className="preparation-checklist">
          <div className="preparation-location"><span><MapPin size={18} aria-hidden="true" /></span><div><strong>Your collection, made clear</strong><small>Three helpful details before pickup</small></div></div>
          {preparationTips.map((tip) => (
            <div className="preparation-tip" key={tip}><span><Check size={14} aria-hidden="true" /></span><p>{tip}</p></div>
          ))}
        </div>
      </div>
    </section>
  );
}
