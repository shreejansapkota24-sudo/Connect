import type { AdminModule } from "./auth";

export type FieldDef = {
  name: string;
  label: string;
  type: "text" | "long" | "number" | "bool" | "date" | "image" | "url" | "select" | "markdown" | "images" | "relation";
  options?: string[];
  required?: boolean;
  help?: string;
  half?: boolean;
  readOnly?: boolean;
  /** for type "relation": prisma model + label field */
  relation?: { model: string; label: string };
};

export type EntityDef = {
  key: string;
  model: string; // prisma delegate name
  label: string;
  plural: string;
  module: AdminModule;
  pk: "id" | "slug";
  titleField: string;
  listCols: { name: string; label: string; type?: "bool" | "date" | "image" | "rel" }[];
  fields: FieldDef[];
  orderBy: Record<string, "asc" | "desc">;
  noCreate?: boolean;
  noDelete?: boolean;
  help?: string;
  defaults?: Record<string, string | number | boolean>;
};

const slugField: FieldDef = { name: "slug", label: "URL slug", type: "text", required: true, help: "lowercase letters, numbers and dashes", half: true };

export const ENTITIES: EntityDef[] = [
  {
    key: "apps",
    model: "app",
    label: "App",
    plural: "Apps & store links",
    module: "builds",
    pk: "id",
    titleField: "nameEn",
    orderBy: { sortOrder: "asc" },
    noCreate: true,
    noDelete: true,
    help: "Enter the Google Play / App Store URLs here, then switch the distribution mode to LIVE on the Builds page. The TestFlight link is used by the iOS beta button.",
    listCols: [{ name: "iconUrl", label: "", type: "image" }, { name: "nameEn", label: "App" }, { name: "playStoreUrl", label: "Google Play URL" }, { name: "appStoreUrl", label: "App Store URL" }],
    fields: [
      { name: "nameEn", label: "Name (English)", type: "text", required: true, half: true },
      { name: "nameNe", label: "Name (नेपाली)", type: "text", required: true, half: true },
      { name: "descEn", label: "Short description (English)", type: "long", required: true, half: true },
      { name: "descNe", label: "Short description (नेपाली)", type: "long", required: true, half: true },
      { name: "iconUrl", label: "App icon", type: "image" },
      { name: "screenshots", label: "Screenshots (one image URL per line, or upload)", type: "images" },
      { name: "minAndroid", label: "Minimum Android version", type: "text", half: true },
      { name: "minIos", label: "Minimum iOS version", type: "text", half: true },
      { name: "playStoreUrl", label: "Google Play URL (for LIVE mode)", type: "url", half: true },
      { name: "appStoreUrl", label: "App Store URL (for LIVE mode)", type: "url", half: true },
      { name: "testflightUrl", label: "TestFlight public link (for TEST mode)", type: "url" },
    ],
  },
  {
    key: "destinations",
    model: "destination",
    label: "Destination",
    plural: "Destinations",
    module: "entities",
    pk: "id",
    titleField: "nameEn",
    orderBy: { sortOrder: "asc" },
    help: "Shown on the Home page (featured ones) and on /destinations.",
    listCols: [{ name: "imageUrl", label: "", type: "image" }, { name: "nameEn", label: "Name" }, { name: "guidesCount", label: "Guides" }, { name: "sortOrder", label: "Order" }, { name: "published", label: "Live", type: "bool" }],
    fields: [
      { name: "nameEn", label: "Name (English)", type: "text", required: true, half: true },
      { name: "nameNe", label: "Name (नेपाली)", type: "text", required: true, half: true },
      slugField,
      { name: "imageUrl", label: "Photo", type: "image" },
      { name: "descEn", label: "Description (English)", type: "long", half: true },
      { name: "descNe", label: "Description (नेपाली)", type: "long", half: true },
      { name: "guidesCount", label: "Number of guides", type: "number", half: true, help: "Shown on the card when above 0" },
      { name: "sortOrder", label: "Order", type: "number", half: true },
      { name: "featured", label: "Show on Home page", type: "bool", half: true },
      { name: "published", label: "Published", type: "bool", half: true },
    ],
    defaults: { featured: true, published: true, sortOrder: 10 },
  },
  {
    key: "sponsors",
    model: "sponsor",
    label: "Sponsor",
    plural: "Sponsors & ads",
    module: "entities",
    pk: "id",
    titleField: "name",
    orderBy: { sortOrder: "asc" },
    help: "Logos appear in the Home page carousel; banners on /advertise. Use the start/end date to schedule a campaign.",
    listCols: [{ name: "logoUrl", label: "", type: "image" }, { name: "name", label: "Name" }, { name: "startDate", label: "Starts", type: "date" }, { name: "endDate", label: "Ends", type: "date" }, { name: "active", label: "Active", type: "bool" }],
    fields: [
      { name: "name", label: "Sponsor name", type: "text", required: true, half: true },
      { name: "link", label: "Link (https://…)", type: "url", half: true },
      { name: "logoUrl", label: "Logo", type: "image", required: true },
      { name: "bannerUrl", label: "Banner (optional)", type: "image" },
      { name: "startDate", label: "Start date", type: "date", half: true },
      { name: "endDate", label: "End date", type: "date", half: true },
      { name: "sortOrder", label: "Order", type: "number", half: true },
      { name: "active", label: "Active", type: "bool", half: true },
    ],
    defaults: { active: true, sortOrder: 10 },
  },
  {
    key: "faq-categories",
    model: "faqCategory",
    label: "FAQ category",
    plural: "FAQ categories",
    module: "entities",
    pk: "id",
    titleField: "nameEn",
    orderBy: { sortOrder: "asc" },
    listCols: [{ name: "nameEn", label: "Name" }, { name: "slug", label: "Slug" }, { name: "sortOrder", label: "Order" }],
    fields: [
      { name: "nameEn", label: "Name (English)", type: "text", required: true, half: true },
      { name: "nameNe", label: "Name (नेपाली)", type: "text", required: true, half: true },
      { ...slugField, help: "Use “guides” for the category shown on the Become a Guide page" },
      { name: "sortOrder", label: "Order", type: "number", half: true },
    ],
    defaults: { sortOrder: 10 },
  },
  {
    key: "faqs",
    model: "faq",
    label: "Question",
    plural: "FAQ questions",
    module: "entities",
    pk: "id",
    titleField: "questionEn",
    orderBy: { sortOrder: "asc" },
    help: "Tick “Show on Home page” for the 5–6 questions in the home FAQ teaser.",
    listCols: [{ name: "questionEn", label: "Question" }, { name: "categoryId", label: "Category", type: "rel" }, { name: "sortOrder", label: "Order" }, { name: "featured", label: "Home", type: "bool" }, { name: "published", label: "Live", type: "bool" }],
    fields: [
      { name: "categoryId", label: "Category", type: "relation", relation: { model: "faqCategory", label: "nameEn" }, required: true },
      { name: "questionEn", label: "Question (English)", type: "text", required: true, half: true },
      { name: "questionNe", label: "Question (नेपाली)", type: "text", required: true, half: true },
      { name: "answerEn", label: "Answer (English)", type: "long", required: true, half: true },
      { name: "answerNe", label: "Answer (नेपाली)", type: "long", required: true, half: true },
      { name: "sortOrder", label: "Order", type: "number", half: true },
      { name: "featured", label: "Show on Home page", type: "bool", half: true },
      { name: "published", label: "Published", type: "bool", half: true },
    ],
    defaults: { published: true, sortOrder: 10 },
  },
  {
    key: "posts",
    model: "post",
    label: "Post",
    plural: "Blog posts",
    module: "entities",
    pk: "id",
    titleField: "titleEn",
    orderBy: { publishedAt: "desc" },
    help: "Body supports Markdown (## headings, **bold**, lists, [links](https://…)).",
    listCols: [{ name: "imageUrl", label: "", type: "image" }, { name: "titleEn", label: "Title" }, { name: "category", label: "Category" }, { name: "publishedAt", label: "Publish date", type: "date" }, { name: "published", label: "Live", type: "bool" }],
    fields: [
      { name: "titleEn", label: "Title (English)", type: "text", required: true, half: true },
      { name: "titleNe", label: "Title (नेपाली)", type: "text", half: true },
      slugField,
      { name: "category", label: "Category", type: "text", half: true },
      { name: "imageUrl", label: "Cover image", type: "image" },
      { name: "excerptEn", label: "Summary (English)", type: "long", half: true },
      { name: "excerptNe", label: "Summary (नेपाली)", type: "long", half: true },
      { name: "bodyEn", label: "Body (English, Markdown)", type: "markdown" },
      { name: "bodyNe", label: "Body (नेपाली, Markdown)", type: "markdown" },
      { name: "publishedAt", label: "Publish date", type: "date", half: true },
      { name: "published", label: "Published", type: "bool", half: true },
    ],
    defaults: { category: "News" },
  },
  {
    key: "testimonials",
    model: "testimonial",
    label: "Testimonial",
    plural: "Testimonials",
    module: "entities",
    pk: "id",
    titleField: "name",
    orderBy: { sortOrder: "asc" },
    help: "The Home page testimonial section is hidden until at least one testimonial is active. Only add real reviews.",
    listCols: [{ name: "name", label: "Name" }, { name: "kind", label: "Type" }, { name: "rating", label: "Stars" }, { name: "active", label: "Active", type: "bool" }],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, half: true },
      { name: "kind", label: "Type", type: "select", options: ["TOURIST", "GUIDE"], half: true },
      { name: "roleEn", label: "Role (English)", type: "text", half: true },
      { name: "roleNe", label: "Role (नेपाली)", type: "text", half: true },
      { name: "quoteEn", label: "Quote (English)", type: "long", required: true, half: true },
      { name: "quoteNe", label: "Quote (नेपाली)", type: "long", required: true, half: true },
      { name: "rating", label: "Stars (1–5)", type: "number", half: true },
      { name: "sortOrder", label: "Order", type: "number", half: true },
      { name: "active", label: "Active", type: "bool", half: true },
    ],
    defaults: { rating: 5, kind: "TOURIST", active: true, sortOrder: 10 },
  },
  {
    key: "legal",
    model: "legalPage",
    label: "Legal page",
    plural: "Legal pages",
    module: "legal",
    pk: "slug",
    titleField: "titleEn",
    orderBy: { slug: "asc" },
    noCreate: true,
    noDelete: true,
    help: "Terms and Privacy must match the text inside the apps. Markdown supported. Remember to review the draft text with the owner/legal counsel.",
    listCols: [{ name: "slug", label: "URL" }, { name: "titleEn", label: "Title" }, { name: "updatedOn", label: "Last updated", type: "date" }],
    fields: [
      { name: "titleEn", label: "Title (English)", type: "text", required: true, half: true },
      { name: "titleNe", label: "Title (नेपाली)", type: "text", required: true, half: true },
      { name: "updatedOn", label: "Last-updated date shown on the page", type: "date", required: true },
      { name: "bodyEn", label: "Text (English, Markdown)", type: "markdown", required: true },
      { name: "bodyNe", label: "Text (नेपाली, Markdown)", type: "markdown", required: true },
    ],
  },
  {
    key: "redirects",
    model: "redirect",
    label: "Redirect",
    plural: "Redirects",
    module: "redirects",
    pk: "id",
    titleField: "fromPath",
    orderBy: { fromPath: "asc" },
    help: "Use when a page URL changes. “From” is a path such as /old-page (no domain). Changes apply within a minute. The built-in short links /get, /get/guide, /android and /ios always exist.",
    listCols: [{ name: "fromPath", label: "From" }, { name: "toPath", label: "To" }, { name: "permanent", label: "301", type: "bool" }, { name: "active", label: "Active", type: "bool" }],
    fields: [
      { name: "fromPath", label: "From path", type: "text", required: true, half: true, help: "e.g. /old-page" },
      { name: "toPath", label: "To (path or full URL)", type: "text", required: true, half: true, help: "e.g. /download or https://…" },
      { name: "permanent", label: "Permanent (301)", type: "bool", half: true },
      { name: "active", label: "Active", type: "bool", half: true },
    ],
    defaults: { permanent: true, active: true },
  },
];

export const entityByKey = (key: string) => ENTITIES.find((e) => e.key === key);
