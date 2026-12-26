// GitHub Pages only knows real files: any other path is served by 404.html with
// a 404 status (then redirected by script), even though the SPA renders it fine.
// Google and Meta both treat that as "page not found": the page can't rank and
// an ad can be rejected. So every public page gets a real copy of index.html,
// served with 200 at "/<route>/", and its own <title>, description, social
// preview and canonical link written into the HTML. Link scrapers (WhatsApp,
// Facebook, iMessage) and the first pass of Google's crawler read these, not
// the tags React sets later. The app router still renders the page as usual.
//
// Also writes sitemap.xml from the same list.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const SITE = "https://www.rogueautomotiveja.com";
const LOGO = `${SITE}/lovable-uploads/962d3bfb-d1d6-4416-8e25-35bf7d657300.png`;
const COATING = `${SITE}/offer-media/coating-hero.jpg`;
const SEALANT = `${SITE}/offer-media/sealant-hero.jpg`;
const ACCORD = `${SITE}/lovable-uploads/rental-honda-accord-1.jpg`;
const PARTS = `${SITE}/parts-media/hero.webp`;

/**
 * path: no leading/trailing slash ("" = home).
 * sitemap: false keeps a page reachable (ads, links in emails) but out of the
 * sitemap, e.g. offers that expire or pages behind a code.
 */
const ROUTES = [
  {
    path: "",
    title: "Rogue Automotive | Car Detailing, Ceramic Coating & Rentals in Kingston",
    description:
      "Premium car detailing and ceramic coating at 17 Westminster Rd, Kingston. Walk-in washes, an AC lounge, car rentals and Rely R8 parts. Book a detail online in a minute.",
    image: COATING,
    priority: "1.0",
  },
  {
    path: "car-wash",
    title: "Car Wash & Detailing in Kingston | Rogue Automotive",
    description:
      "Walk-in washes and detail packages from Bronze to Platinum, plus ceramic coating, paint correction and ambient lighting. See prices and book a detail online.",
    image: COATING,
    priority: "0.9",
  },
  {
    path: "offers/ceramic-coating",
    title: "Ceramic Coating in Kingston, Jamaica | Rogue Automotive",
    description:
      "Gyeon ceramic coating with a full polish, fixed prices by vehicle size. Book online with a 30% deposit at 17 Westminster Rd, Kingston.",
    image: COATING,
    priority: "0.9",
  },
  {
    path: "offers/showroom-package",
    title: "Paint Correction + Ceramic Coating in Kingston | Rogue Automotive",
    description:
      "The Showroom Package: two-step paint correction plus a Gyeon ceramic coating. Photo report, warranty card, free 90-day wash, and a 12-month beading guarantee.",
    image: COATING,
    priority: "0.9",
  },
  {
    path: "gift-cards",
    title: "Car Detailing Gift Cards | Rogue Automotive Kingston",
    description:
      "Give a ceramic coating or a full detail. Pay online and the gift card is emailed instantly. They book when it suits them, any time in the next 12 months.",
    image: COATING,
    priority: "0.8",
  },
  {
    path: "car-rentals",
    title: "Car Rentals in Kingston, Jamaica | Rogue Automotive",
    description:
      "Rent a detailed Honda Accord by the day in Kingston, Jamaica. Insurance included. Pick your dates and book online with a 30% deposit.",
    image: ACCORD,
    priority: "0.8",
  },
  {
    path: "car-rentals/honda-accord",
    title: "Honda Accord Rental, Kingston | Rogue Automotive",
    description: "Rent a detailed Honda Accord by the day in Kingston, Jamaica. Check dates and book online.",
    image: ACCORD,
    priority: "0.7",
  },
  // Retired cars (available: false in src/lib/rentalFleet.ts) redirect to
  // /car-rentals, so they must not be listed here. The Fit Shuttle left 2026-12-17.
  {
    path: "car-sales",
    title: "Used Cars for Sale in Kingston | Rogue Automotive",
    description: "Quality used vehicles for sale at Rogue Automotive, 17 Westminster Rd, Kingston. See what's available and send an enquiry.",
    priority: "0.6",
  },
  {
    path: "parts",
    title: "Rely R8 Parts & Accessories | Rogue Parts Jamaica",
    description: "Bars, covers, liners and mats for the Rely R8, pooled into one container from the factory.",
    image: PARTS,
    priority: "0.6",
  },
  { path: "parts/list", title: "Rely R8 Parts List | Rogue Parts Jamaica", image: PARTS, priority: "0.5" },
  {
    path: "offers/ceramic-sealant",
    title: "50% Off Your Wash with Ceramic Sealant | Rogue Automotive",
    description: "Add a ceramic sealant to your wash and get half off the wash. Walk in at 17 Westminster Rd, Kingston.",
    image: SEALANT,
    sitemap: false,
  },
  { path: "offers/coating-combo", image: COATING, sitemap: false },
  {
    path: "offers/december-coating",
    title: "December Special: Ceramic Coating, One Price Any Size | Rogue Automotive",
    description: "1-year coating J$60,000 or 3-year J$100,000, any vehicle size, until December 31.",
    image: COATING,
    sitemap: false,
  },
  { path: "paint-check", sitemap: false },
  { path: "terms", title: "Terms of Service | Rogue Automotive", priority: "0.2" },
  { path: "privacy", title: "Privacy Policy | Rogue Automotive", priority: "0.2" },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const base = readFileSync("dist/index.html", "utf8");

/** Replace the content of one <meta> (by name or property) in the template. */
function setMeta(html, attr, key, value) {
  const re = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`);
  if (!re.test(html)) throw new Error(`static-routes: index.html has no <meta ${attr}="${key}">`);
  return html.replace(re, `$1${esc(value)}$2`);
}

function pageHtml(route) {
  const url = `${SITE}/${route.path ? `${route.path}/` : ""}`;
  let html = base;
  if (route.title) {
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(route.title)}</title>`);
    html = setMeta(html, "property", "og:title", route.title);
    html = setMeta(html, "name", "twitter:title", route.title);
  }
  if (route.description) {
    html = setMeta(html, "name", "description", route.description);
    html = setMeta(html, "property", "og:description", route.description);
    html = setMeta(html, "name", "twitter:description", route.description);
  }
  const image = route.image ?? LOGO;
  html = setMeta(html, "property", "og:image", image);
  html = setMeta(html, "name", "twitter:image", image);
  html = setMeta(html, "property", "og:url", url);
  html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`);
  return html;
}

for (const route of ROUTES) {
  const html = pageHtml(route);
  if (route.path === "") {
    // The home hero's poster image is the first thing a phone paints; let the
    // browser fetch it alongside the JS instead of after React renders the <img>.
    const preload = '<link rel="preload" as="image" href="/offer-media/coating-hero.jpg" fetchpriority="high" />';
    writeFileSync("dist/index.html", html.replace("</head>", `    ${preload}\n  </head>`));
  } else {
    mkdirSync(`dist/${route.path}`, { recursive: true });
    writeFileSync(`dist/${route.path}/index.html`, html);
  }
}

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${ROUTES.filter((r) => r.sitemap !== false)
  .map(
    (r) =>
      `  <url><loc>${SITE}/${r.path ? `${r.path}/` : ""}</loc><lastmod>${today}</lastmod><priority>${r.priority ?? "0.5"}</priority></url>`,
  )
  .join("\n")}
</urlset>
`;
writeFileSync("dist/sitemap.xml", sitemap);

console.log(`static routes: ${ROUTES.length} pages, sitemap: ${ROUTES.filter((r) => r.sitemap !== false).length} urls`);
