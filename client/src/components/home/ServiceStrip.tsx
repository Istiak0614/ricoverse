// client/src/components/home/ServiceStrip.tsx
import { Banknote, RotateCcw, ShieldCheck, Truck } from 'lucide-react';

const services = [
  {
    icon: Truck,
    title: 'Free delivery in Dhaka',
    text: 'On orders over ৳3,000. Nationwide in 3–5 days.',
  },
  {
    icon: Banknote,
    title: 'Cash on delivery',
    text: 'Pay when it arrives, anywhere in Bangladesh.',
  },
  { icon: RotateCcw, title: '7-day easy returns', text: 'Not right? Exchange or return, no fuss.' },
  { icon: ShieldCheck, title: 'Secure payment', text: 'bKash, Nagad and cards via SSLCommerz.' },
];

export function ServiceStrip() {
  return (
    <section aria-label="Our services" className="border-y border-line">
      <ul className="container-site grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        {services.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-4">
            <Icon className="mt-0.5 size-6 shrink-0 stroke-[1.25] text-bronze" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium">{title}</p>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
