import type { Metadata } from "next";
import Footer from "@/components/footer";
import styles from "@/components/legal/legal-page.module.css";

export const metadata: Metadata = {
  title: "Privacy Policy | Wastoria",
  description: "Learn how Wastoria uses information to provide waste collection and recycling services.",
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <main className={styles.page}>
        <article className={styles.document}>
          <p className={styles.eyebrow}>Wastoria · Privacy</p>
          <h1>Privacy Policy</h1>
          <p className={styles.intro}>This notice explains the information used to operate Wastoria’s collection, account, and support features.</p>

          <section className={styles.section}>
            <h2>Information you provide</h2>
            <p>When you register or use the platform, you may provide your name, email address, phone number, profile image, pickup address, selected waste categories, quantity estimates, pickup preferences, and information or images submitted with a request. Operators may add actual collected quantities, service notes, and collection proof.</p>
          </section>

          <section className={styles.section}>
            <h2>How the information is used</h2>
            <ul>
              <li>To create and secure accounts and show the appropriate customer, operator, or administrator workspace.</li>
              <li>To submit, assign, schedule, collect, and track waste collection requests.</li>
              <li>To calculate collection charges from recorded quantities and applicable category pricing, and to display payment status and transaction records.</li>
              <li>To provide service notifications and respond to support requests.</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2>Payments, sign-in, and service providers</h2>
            <p>Card checkout is handled by Stripe. Wastoria receives payment and transaction details needed to verify and display a payment; card details are entered on Stripe’s checkout page. If you use Google sign-in, Google provides account information needed to authenticate you. Images may be handled by the platform’s configured image-hosting service.</p>
          </section>

          <section className={styles.section}>
            <h2>AI assistant</h2>
            <p>Messages submitted to the recycling assistant are sent to the configured AI provider to generate a response. Do not include passwords, payment-card details, or other sensitive information in a chat. The assistant provides general recycling guidance and does not confirm account, collection, or payment records.</p>
          </section>

          <section className={styles.section}>
            <h2>Storage and access</h2>
            <p>Account, request, notification, and transaction records are stored in the platform’s configured database and services. Access to records is limited by the application’s account and role permissions. Information is kept as needed to operate the service and maintain its records.</p>
          </section>

          <section className={styles.section}>
            <h2>Questions or requests</h2>
            <p>For questions about this policy or information associated with your account, contact <a href="mailto:mh3915287@gmail.com">mh3915287@gmail.com</a>.</p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
