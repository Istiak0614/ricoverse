// client/src/components/PageMeta.tsx
// Description, canonical link and "don't index" for search engines (CR-3).
// React 19 moves these tags into <head> by itself. Google runs the shop's JavaScript, so it
// reads them; Facebook/WhatsApp don't — their link previews come from the server (see
// server/src/modules/seo and index.html's default og: tags).
import { DEFAULT_DESCRIPTION, metaDescription } from '@/lib/seo';

interface PageMetaProps {
  description?: string;
  /** Path of the one true address of this page, e.g. "/product/chikankari-cotton-kurti" */
  canonicalPath?: string;
  /** Account, admin, checkout... pages that shouldn't appear in Google */
  noindex?: boolean;
}

export function PageMeta({
  description = DEFAULT_DESCRIPTION,
  canonicalPath,
  noindex,
}: PageMetaProps) {
  return (
    <>
      <meta name="description" content={metaDescription(description)} />
      {canonicalPath && <link rel="canonical" href={`${window.location.origin}${canonicalPath}`} />}
      {noindex && <meta name="robots" content="noindex, nofollow" />}
    </>
  );
}
