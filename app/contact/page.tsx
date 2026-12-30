import type { Metadata } from "next";
import { LegalPage, CONTACT_EMAIL } from "@/components/Chrome";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  return (
    <LegalPage title="Contact us">
      <p>
        For payment issues, listing removal or anything else, email{" "}
        <a className="text-blue hover:underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Please include your business name and payment ID if you have one. We reply within 2 working days.
      </p>
    </LegalPage>
  );
}
