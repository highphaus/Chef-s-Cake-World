import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact-Us',
  description:
    "Contact Chef's Cake World branches in Alamcode, Kazhakootam, Ulloor, Kumarapuram, Mannanthala, Chanthavila, Vetturoad & Vattappara for custom orders & inquiries.",
  alternates: {
    canonical: '/contactus',
  },
  openGraph: {
    title: "Contact-Us | Chef's Cake World",
    description:
      "Call or message any of our 8 Chef's Cake World shops across Kerala for birthday cakes, wedding cakes, and same-day delivery.",
    url: '/contactus',
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
