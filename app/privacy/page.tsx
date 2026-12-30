import type { Metadata } from "next";
import { LegalPage, CONTACT_EMAIL } from "@/components/Chrome";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy">
      <h2>What we collect</h2>
      <p>
        When you list a business we collect the business name, description, website and logo you submit. These are shown publicly on ClimbTop. Payment details (card, UPI, bank) are collected and processed by Razorpay and never reach our servers; we only receive a payment ID and status.
      </p>
      <h2>How we use it</h2>
      <ul>
        <li>To display your listing and run the leaderboard.</li>
        <li>To confirm payments, issue refunds and prevent fraud or abuse.</li>
      </ul>
      <h2>Sharing</h2>
      <p>
        We share data only with the service providers needed to operate the site: Razorpay (payments), Supabase (database and file storage) and Vercel (hosting). We do not sell your data.
      </p>
      <h2>Your choices</h2>
      <p>
        To have your listing details corrected or removed, email {CONTACT_EMAIL} with the business name and website.
      </p>
    </LegalPage>
  );
}
