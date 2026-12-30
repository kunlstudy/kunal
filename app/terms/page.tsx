import type { Metadata } from "next";
import { LegalPage, CONTACT_EMAIL } from "@/components/Chrome";

export const metadata: Metadata = { title: "Terms of Service" };

export default function Terms() {
  return (
    <LegalPage title="Terms of Service">
      <h2>How ClimbTop works</h2>
      <p>
        ClimbTop shows one business at the top spot. Any business may replace it by paying ₹1 more than the amount paid by the current top business. The price increases by ₹1 each time the top spot changes hands.
      </p>
      <h2>Your listing</h2>
      <ul>
        <li>You confirm you own or are authorised to promote the business, name, logo and website you submit.</li>
        <li>You must not submit unlawful, misleading, hateful, adult, infringing or malicious content or links.</li>
        <li>We may remove any listing at our discretion, including for breach of these terms.</li>
        <li>Your listing stays on the leaderboard after you are replaced, but there is no guarantee of any duration at the top spot. You can be replaced seconds after paying.</li>
      </ul>
      <h2>Payments</h2>
      <p>
        Prices are in Indian Rupees. Payments are processed by Razorpay; we do not store your card or UPI details. See our Refund Policy for when you are refunded.
      </p>
      <h2>No guarantees</h2>
      <p>
        ClimbTop provides placement only. We do not guarantee traffic, sales or any business result. The service is provided “as is”, and our liability is limited to the amount you paid for the affected listing.
      </p>
      <h2>Contact</h2>
      <p>Questions about these terms: {CONTACT_EMAIL}</p>
    </LegalPage>
  );
}
