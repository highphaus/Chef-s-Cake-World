import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Our Bakery Branches in Kerala',
  description:
    "Find your nearest Chef's Cake World shop across Alamcode, Kazhakootam, Ambalathinkara, Vetturoad, Mannanthala, Chanthavila, Ulloor, Kumarapuram & Vattappara.",
  alternates: {
    canonical: '/branches',
  },
  openGraph: {
    title: "Our Kerala Branches | Chef's Cake World",
    description:
      "Visit or order 2-hour cake delivery from our 8 signature Chef's Cake World shops across Thiruvananthapuram and Alamcode.",
    url: '/branches',
  },
};

export default function BranchesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
