import type { T } from "@/lib/content";
import { LeadForm, type FormField } from "./LeadForm";

const msgs = (t: T) => ({
  submit: t("form.submit"),
  sending: t("form.sending"),
  success: t("form.success"),
  error: t("form.error"),
  ratelimit: t("form.ratelimit"),
  required: t("form.required"),
});

export function ContactForm({ t }: { t: T }) {
  const fields: FormField[] = [
    { name: "name", label: t("form.name"), required: true, autoComplete: "name", half: true },
    { name: "email", label: t("form.email"), kind: "email", required: true, autoComplete: "email", half: true },
    { name: "subject", label: t("form.subject") },
    { name: "message", label: t("form.message"), kind: "textarea", required: true },
  ];
  return <LeadForm type="contact" fields={fields} msgs={msgs(t)} />;
}

export function BetaFeedbackForm({ t }: { t: T }) {
  const fields: FormField[] = [
    { name: "name", label: t("form.name"), required: true, half: true, autoComplete: "name" },
    { name: "email", label: t("form.email"), kind: "email", required: true, half: true, autoComplete: "email" },
    { name: "app", label: t("form.app"), kind: "select", required: true, half: true, options: [{ value: "Connect User", label: "Connect User" }, { value: "Connect Guide", label: "Connect Guide" }] },
    { name: "device", label: t("form.device"), required: true, half: true, placeholder: "e.g. Samsung Galaxy A34" },
    { name: "os", label: t("form.os"), required: true, half: true, placeholder: "e.g. Android 14 / iOS 17.4" },
    { name: "screenshot", label: t("form.screenshot"), kind: "file", half: true },
    { name: "message", label: t("form.description"), kind: "textarea", required: true },
  ];
  return <LeadForm type="beta-feedback" fields={fields} msgs={msgs(t)} />;
}

export function GuidePreregForm({ t }: { t: T }) {
  const fields: FormField[] = [
    { name: "name", label: t("form.name"), required: true, half: true, autoComplete: "name" },
    { name: "phone", label: t("form.phone"), kind: "tel", required: true, half: true, autoComplete: "tel" },
    { name: "email", label: t("form.email"), kind: "email", half: true, autoComplete: "email" },
    { name: "location", label: t("form.location"), required: true, half: true },
    { name: "languages", label: t("form.languages"), required: true, half: true, placeholder: "Nepali, English, Hindi…" },
    { name: "experience", label: t("form.experience"), half: true },
  ];
  return <LeadForm type="guide-prereg" fields={fields} msgs={msgs(t)} />;
}

export function SponsorForm({ t }: { t: T }) {
  const fields: FormField[] = [
    { name: "name", label: t("form.name"), required: true, half: true, autoComplete: "name" },
    { name: "company", label: t("form.company"), required: true, half: true, autoComplete: "organization" },
    { name: "email", label: t("form.email"), kind: "email", required: true, half: true, autoComplete: "email" },
    { name: "phone", label: t("form.phone"), kind: "tel", half: true, autoComplete: "tel" },
    { name: "message", label: t("form.message"), kind: "textarea", required: true },
  ];
  return <LeadForm type="sponsor" fields={fields} msgs={msgs(t)} />;
}

export function IosInviteForm({ t }: { t: T }) {
  const fields: FormField[] = [
    { name: "name", label: t("form.name"), required: true, half: true, autoComplete: "name" },
    { name: "email", label: t("form.email"), kind: "email", required: true, half: true, autoComplete: "email" },
  ];
  return <LeadForm type="ios-invite" fields={fields} msgs={msgs(t)} />;
}

export function DeleteAccountForm({ t }: { t: T }) {
  const fields: FormField[] = [
    { name: "name", label: t("form.name"), half: true, autoComplete: "name" },
    { name: "email", label: t("form.email"), kind: "email", required: true, half: true, autoComplete: "email" },
    { name: "phone", label: t("form.phone"), kind: "tel", half: true, autoComplete: "tel" },
    { name: "message", label: t("delete.form.reason"), kind: "textarea" },
    { name: "confirm", label: t("delete.form.confirm"), kind: "checkbox", required: true },
  ];
  return <LeadForm type="delete-account" fields={fields} msgs={msgs(t)} />;
}

export function NewsletterForm({ t, onDark = false }: { t: T; onDark?: boolean }) {
  const fields: FormField[] = [{ name: "email", label: t("common.newsletter.placeholder"), kind: "email", required: true, autoComplete: "email" }];
  return <LeadForm type="newsletter" fields={fields} compact onDark={onDark} msgs={{ ...msgs(t), submit: t("common.newsletter.button") }} />;
}

export function ReportProblemForm({ t, locale }: { t: T; locale: "en" | "ne" }) {
  const isNe = locale === "ne";
  const fields: FormField[] = [
    { name: "name", label: t("form.name"), required: true, half: true, autoComplete: "name" },
    { name: "email", label: t("form.email"), kind: "email", required: true, half: true, autoComplete: "email" },
    {
      name: "category",
      label: isNe ? "समस्याको प्रकार" : "Issue type",
      kind: "select",
      required: true,
      options: isNe
        ? [
            { value: "Safety incident", label: "सुरक्षा घटना" },
            { value: "Guide conduct", label: "गाइडको आचरण" },
            { value: "Payment or booking", label: "भुक्तानी वा बुकिङ" },
            { value: "Suspicious profile", label: "शंकास्पद प्रोफाइल" },
            { value: "Other", label: "अन्य" },
          ]
        : [
            { value: "Safety incident", label: "Safety incident" },
            { value: "Guide conduct", label: "Guide or traveller conduct" },
            { value: "Payment or booking", label: "Payment or booking dispute" },
            { value: "Suspicious profile", label: "Suspicious or fake profile" },
            { value: "Other", label: "Other" },
          ],
    },
    { name: "message", label: t("form.description"), kind: "textarea", required: true },
  ];
  return <LeadForm type="report" fields={fields} msgs={msgs(t)} />;
}
