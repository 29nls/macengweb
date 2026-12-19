import { Helmet } from "react-helmet-async";

// Shared head tags. Every route renders the same complete tag set so Helmet
// replaces the static data-rh tags in index.html instead of duplicating them.
export default function SeoHead({
  title,
  description,
  canonical,
  image = "https://maceng.my.id/Meta.jpg",
  robots = "index, follow",
  siteName = "Maceng",
  jsonLd = null,
}) {
  return (
    <Helmet>
      <html lang="en" />
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={robots} />
      {canonical ? <link rel="canonical" href={canonical} /> : null}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      {canonical ? <meta property="og:url" content={canonical} /> : null}
      <meta property="og:image" content={image} />
      <meta name="twitter:card" content="summary_large_image" />
      {canonical ? <meta name="twitter:url" content={canonical} /> : null}
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      {jsonLd ? <script type="application/ld+json">{JSON.stringify(jsonLd)}</script> : null}
    </Helmet>
  );
}
