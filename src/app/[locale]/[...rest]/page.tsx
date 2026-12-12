import { notFound } from "next/navigation";

/** Any unknown URL ends up here so the friendly localized 404 page is shown. */
export default function CatchAll() {
  notFound();
}
