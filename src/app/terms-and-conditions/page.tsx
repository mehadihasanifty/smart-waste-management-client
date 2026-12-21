import type { Metadata } from "next";
import Footer from "@/components/footer";
import styles from "@/components/legal/legal-page.module.css";

export const metadata: Metadata = {
  title: "Terms & Conditions | Wastoria",
  description: "Read the terms for using Wastoria’s collection and recycling platform.",
};

export default function TermsAndConditionsPage() {
  return (
    <>
      <main className={styles.page}>
        <article className={styles.document}>
          <p className={styles.eyebrow}>Wastoria · Service terms</p>
          <h1>Terms &amp; Conditions</h1>
          <p className={styles.intro}>These terms describe the basic rules for using Wastoria to arrange and track waste collection.</p>

          <section className={styles.section}>
            <h2>Accounts and accurate information</h2>
            <p>Provide accurate account, contact, address, and request details, and keep your sign-in credentials secure. Use only the workspace and actions available to your account role. Do not submit information or material that you are not authorized to share.</p>
          </section>

          <section className={styles.section}>
            <h2>Collection requests</h2>
            <p>Requests can be submitted for categories and service areas currently offered on the platform. Submission does not itself confirm a pickup. An administrator reviews and assigns eligible requests, and the assigned operator confirms the pickup schedule. Keep the waste details and pickup location current so the team can assess and complete the collection.</p>
          </section>

          <section className={styles.section}>
            <h2>Collection quantities and charges</h2>
            <p>Any amount shown before collection is an estimate based on the information available at request time. The final collection fee is determined from the actual quantities recorded after collection and the applicable category pricing. The final fee shown on the request is the amount presented for payment.</p>
          </section>

          <section className={styles.section}>
            <h2>Cancellation and payment</h2>
            <p>A request may be cancelled before collection. Once collection has been recorded, cancellation is no longer available through the normal request flow. Card payments are processed through Stripe and a payment is marked paid only after server-side verification. If cash payment is offered for a request, follow the instructions shown by the platform and the assigned operator; the platform record should reflect confirmation before it is treated as paid.</p>
          </section>

          <section className={styles.section}>
            <h2>Recycling information and assistant</h2>
            <p>The recycling assistant provides general educational guidance. It does not create or verify collection requests, charges, payments, or platform statistics. Check your request details and platform status for account-specific information.</p>
          </section>

          <section className={styles.section}>
            <h2>Service changes and support</h2>
            <p>Available categories, service areas, pricing, and platform features may be updated by the platform administrators. If you need help with a request or these terms, contact <a href="mailto:mh3915287@gmail.com">mh3915287@gmail.com</a>.</p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
