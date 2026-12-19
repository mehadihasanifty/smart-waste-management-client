import { BadgeCheck, ClipboardList, CreditCard, Recycle, Truck } from "lucide-react";

const collectionSteps = [
  {
    icon: ClipboardList,
    title: "Submit a collection request",
    description: "Choose the waste categories and send your preferred pickup details.",
  },
  {
    icon: BadgeCheck,
    title: "Admin approves the request",
    description: "The admin reviews the request and confirms the collection plan.",
  },
  {
    icon: Truck,
    title: "Operator collects the waste",
    description: "The assigned operator visits the pickup location and collects the waste.",
  },
  {
    icon: CreditCard,
    title: "Customer pays the collection fee",
    description: "The customer completes the fee payment for the collection service.",
  },
  {
    icon: Recycle,
    title: "Waste is sorted and recycled",
    description: "Collected materials are sorted and suitable items are sent for recycling.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="process-section" id="services" aria-labelledby="process-title">
      <div className="process-shell">
        <div className="process-heading">
          <span className="section-kicker">From request to next life</span>
          <h2 id="process-title">How the collection works</h2>
          <p>Five simple steps connect your pickup request to responsible sorting.</p>
        </div>

        <ol className="process-steps">
          {collectionSteps.map(({ icon: Icon, title, description }, index) => (
            <li className="process-step" key={title}>
              <span className="process-step-number">0{index + 1}</span>
              <span className="process-step-icon"><Icon size={22} strokeWidth={1.7} aria-hidden="true" /></span>
              <h3>{index === 0 ? <>Submit a collection<br />request</> : title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
