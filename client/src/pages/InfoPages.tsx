// client/src/pages/InfoPages.tsx — Help, About, Privacy, Terms, Refund policy (CR-3)
// The footer used to link to pages that didn't exist. SSLCommerz also asks for privacy, terms and
// refund pages before it turns on live payments. The legal pages are a plain-language starting
// point — the owner should read and adjust them before launch (see the CR-3 guide).
import { MessageCircle, Ruler } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { PageMeta } from '@/components/PageMeta';
import { SizeGuideModal } from '@/components/product/SizeGuideModal';
import { Button } from '@/components/ui/Button';
import { SHOP_INFO, whatsappLink } from '@/lib/contact';

const UPDATED = '24 December 2026';

function InfoLayout({
  eyebrow,
  title,
  description,
  path,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  path: string;
  children: ReactNode;
}) {
  // /help#returns → scroll to that section (the router only scrolls to the top)
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);
  return (
    <div className="container-site py-12 lg:py-16">
      <title>{`${title} — RICOVERSE`}</title>
      <PageMeta description={description} canonicalPath={path} />
      <article className="mx-auto max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-2 text-4xl sm:text-5xl">{title}</h1>
        <div className="mt-8 space-y-10 leading-relaxed text-ink-soft [&_h2]:mb-3 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_p+p]:mt-3 [&_section]:scroll-mt-24 [&_strong]:text-ink [&_ul]:mt-3 [&_ul]:space-y-1.5">
          {children}
        </div>
      </article>
    </div>
  );
}

const contactLine = (
  <>
    WhatsApp or call {SHOP_INFO.phone || 'us'} — we usually reply within a few hours, 10 am to 8 pm,
    Saturday to Thursday.
  </>
);

export function HelpPage() {
  const [sizeGuide, setSizeGuide] = useState(false);
  const chat = whatsappLink('Hi RICOVERSE! I need some help.');
  return (
    <InfoLayout
      eyebrow="Help"
      title="Help & delivery"
      description="Delivery times and charges, returns and exchanges, sizes and how to reach RICOVERSE."
      path="/help"
    >
      <section id="delivery">
        <h2>Delivery</h2>
        <ul>
          <li>
            <strong>Inside Dhaka:</strong> 1–2 days, ৳70 — free on orders over ৳3,000. Express (same
            or next day): ৳150.
          </li>
          <li>
            <strong>Outside Dhaka:</strong> 3–5 days, ৳130.
          </li>
          <li>Cash on delivery everywhere, or pay online with bKash, Nagad, Rocket or card.</li>
          <li>
            Follow your parcel any time on{' '}
            <Link to="/track-order" className="underline underline-offset-4">
              Track my order
            </Link>
            .
          </li>
        </ul>
      </section>
      <section id="returns">
        <h2>Returns & exchanges</h2>
        <p>
          Changed your mind, or the size isn't right? Exchange or return within{' '}
          <strong>7 days of delivery</strong>, unworn, unwashed and with the tags on. Message us
          with your order number and we'll arrange it. Full details are in our{' '}
          <Link to="/refund-policy" className="underline underline-offset-4">
            refund policy
          </Link>
          .
        </p>
      </section>
      <section id="size-guide">
        <h2>Size guide</h2>
        <p>Measurements for women, men and kids, in inches.</p>
        <Button variant="outline" className="mt-4" onClick={() => setSizeGuide(true)}>
          <Ruler className="size-4" aria-hidden="true" /> Open the size guide
        </Button>
      </section>
      <section id="contact">
        <h2>Contact us</h2>
        <p>{contactLine}</p>
        {chat && (
          <a
            href={chat}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex h-11 items-center gap-2 bg-ink px-6 text-sm text-paper hover:bg-bronze-dark"
          >
            <MessageCircle className="size-4" aria-hidden="true" /> Chat on WhatsApp
          </a>
        )}
      </section>
      <SizeGuideModal open={sizeGuide} onClose={() => setSizeGuide(false)} />
    </InfoLayout>
  );
}

export function AboutPage() {
  return (
    <InfoLayout
      eyebrow="RICOVERSE"
      title="Our story"
      description="RICOVERSE makes considered clothing for women, men and kids in Dhaka — fewer, better pieces made to be kept."
      path="/about"
    >
      <p>
        RICOVERSE started with a simple idea: clothes should be worn for years, not seasons. We
        design in Dhaka, choose natural fabrics like linen and cotton, and keep our collections
        small so every piece gets the attention it deserves.
      </p>
      <p>
        From breezy chikankari kurtis to the white shirt you'll reach for every Monday — and tees
        tough enough for the playground — we make clothing for the whole family.
      </p>
      <p>
        Questions?{' '}
        <Link to="/help#contact" className="underline underline-offset-4">
          Talk to us
        </Link>
        .
      </p>
    </InfoLayout>
  );
}

export function PrivacyPage() {
  return (
    <InfoLayout
      eyebrow="Legal"
      title="Privacy policy"
      description="What RICOVERSE collects when you shop, why, and how we keep it safe."
      path="/privacy"
    >
      <p>Last updated {UPDATED}.</p>
      <section>
        <h2>What we collect</h2>
        <ul>
          <li>
            Your name, email or phone number and password (stored encrypted) when you sign up.
          </li>
          <li>Delivery addresses and phone numbers you save or use at checkout.</li>
          <li>Your orders, wishlist, bag and reviews.</li>
        </ul>
      </section>
      <section>
        <h2>Why we use it</h2>
        <p>
          Only to run the shop: to deliver your orders, contact you about them, handle returns and
          keep your account safe. We share your name, phone and address with our delivery partner
          for your parcel, and nothing else with anyone.
        </p>
      </section>
      <section>
        <h2>Payments</h2>
        <p>
          Online payments are handled by SSLCommerz. Your card, bKash or Nagad details go straight
          to them — RICOVERSE never sees or stores them.
        </p>
      </section>
      <section>
        <h2>Your choices</h2>
        <p>
          You can change your details and addresses in your account at any time. To delete your
          account and data, message us and we'll do it within 7 days (order records may be kept
          where the law requires).
        </p>
      </section>
      <section>
        <h2>Cookies</h2>
        <p>
          We use one cookie to keep you signed in, and your browser stores your bag and recently
          viewed products. We don't use advertising trackers.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>{contactLine}</p>
      </section>
    </InfoLayout>
  );
}

export function TermsPage() {
  return (
    <InfoLayout
      eyebrow="Legal"
      title="Terms & conditions"
      description="The terms for shopping at RICOVERSE: orders, prices, payment, delivery and returns."
      path="/terms"
    >
      <p>Last updated {UPDATED}.</p>
      <section>
        <h2>Orders</h2>
        <p>
          When you place an order you'll get an order number. We may cancel an order if an item
          turns out to be out of stock, the price was clearly wrong, or we can't reach you to
          confirm a cash-on-delivery order — if you paid online, you'll get a full refund.
        </p>
      </section>
      <section>
        <h2>Prices & payment</h2>
        <p>
          Prices are in Bangladeshi taka (৳) and include VAT where it applies. Delivery charges are
          shown before you pay. Pay by cash on delivery, or online through SSLCommerz (bKash, Nagad,
          Rocket, cards).
        </p>
      </section>
      <section>
        <h2>Delivery</h2>
        <p>
          We deliver across Bangladesh. Times on the{' '}
          <Link to="/help#delivery" className="underline underline-offset-4">
            help page
          </Link>{' '}
          are estimates; we'll keep you posted if anything is delayed.
        </p>
      </section>
      <section>
        <h2>Returns</h2>
        <p>
          See our{' '}
          <Link to="/refund-policy" className="underline underline-offset-4">
            refund policy
          </Link>
          .
        </p>
      </section>
      <section>
        <h2>Your account</h2>
        <p>
          Keep your password private. Reviews must be about the product and honest; we may hide
          reviews that aren't.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>{contactLine}</p>
      </section>
    </InfoLayout>
  );
}

export function RefundPolicyPage() {
  return (
    <InfoLayout
      eyebrow="Legal"
      title="Return & refund policy"
      description="Exchange or return RICOVERSE pieces within 7 days of delivery. How refunds work for cash and online payments."
      path="/refund-policy"
    >
      <p>Last updated {UPDATED}.</p>
      <section>
        <h2>7-day returns and exchanges</h2>
        <ul>
          <li>Within 7 days of delivery, unworn, unwashed, with the tags on.</li>
          <li>
            Message us with your order number; we'll arrange pickup or tell you where to send it.
          </li>
          <li>Exchanges for another size or colour are free when it's in stock.</li>
          <li>
            Wrong or faulty item? We cover all delivery costs. For a change of mind, the delivery
            charge isn't refunded.
          </li>
        </ul>
      </section>
      <section>
        <h2>Refunds</h2>
        <ul>
          <li>
            <strong>Paid online:</strong> refunded to the same bKash, Nagad, Rocket or card through
            SSLCommerz within 7–10 working days after we receive the item.
          </li>
          <li>
            <strong>Cash on delivery:</strong> refunded by bKash or Nagad to a number you give us,
            within 3–5 working days.
          </li>
          <li>Cancelled before shipping and already paid online? Refunded in full.</li>
        </ul>
      </section>
      <section>
        <h2>Contact</h2>
        <p>{contactLine}</p>
      </section>
    </InfoLayout>
  );
}
