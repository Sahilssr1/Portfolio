"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, ArrowUpRight, Check, CheckCircle2, Copy, Github, Linkedin, Loader2, MailWarning, Send } from "lucide-react";
import { chapters, contact, siteConfig } from "@/data/content";
import ChapterMark from "@/components/ui/ChapterMark";
import SplitText from "@/components/ui/SplitText";
import Reveal from "@/components/ui/Reveal";
import Magnetic from "@/components/ui/Magnetic";
import LocalTime from "@/components/ui/LocalTime";
import { useResumePreview } from "@/components/resume/Resume";

const chapter = chapters.find((c) => c.id === "contact")!;

const formSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name (at least 2 characters).").max(80),
  email: z.email("Please enter a valid email address.").max(120),
  message: z.string().trim().min(10, "Your message should be at least 10 characters.").max(2000),
});

type FormValues = z.infer<typeof formSchema>;
type SubmitState = "idle" | "sending" | "sent" | "activation" | "failed";

const field =
  "peer w-full border-0 border-b border-ink/35 bg-transparent px-0 py-3 text-[1.15rem] text-ink placeholder:text-ink/50 transition-colors focus:border-ink focus:shadow-[0_1px_0_var(--ink)] focus:outline-none focus-visible:outline-none";
const LABEL = "label block text-ink";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-center gap-1.5 text-[14px] font-medium text-ink">
      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

export default function Contact() {
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [copied, setCopied] = useState(false);
  const openResume = useResumePreview();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(formSchema) });

  /**
   * Delivered by FormSubmit (no-signup form relay) straight to Sahil's inbox.
   * The endpoint was activated once via the link FormSubmit emailed to the site owner;
   * the visitor's address is sent as the message's email field and Reply-To.
   */
  const onSubmit = async (values: FormValues) => {
    setSubmitState("sending");
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${siteConfig.email}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          message: values.message,
          _subject: `Portfolio contact — ${values.name}`,
          _template: "table",
          _captcha: "false",
        }),
      });
      const data = (await res.json().catch(() => null)) as { success?: string; message?: string } | null;
      if (data?.success === "true") {
        setSubmitState("sent");
      } else if (data?.message && /activat/i.test(data.message)) {
        setSubmitState("activation");
      } else {
        setSubmitState("failed");
      }
    } catch {
      setSubmitState("failed");
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${siteConfig.email}`;
    }
  };

  const links = [
    { label: "LinkedIn", href: siteConfig.linkedin, icon: Linkedin, detail: "Connect" },
    { label: "GitHub", href: siteConfig.github, icon: Github, detail: `github.com/${siteConfig.githubUsername}` },
  ];

  return (
    <section id="contact" data-header="light" data-chapter="contact" aria-labelledby="contact-title" className="theme-volt relative pt-[clamp(5rem,11vw,10rem)] pb-[clamp(5rem,10vw,9rem)]">
      <div className="wrap">
        <ChapterMark number={chapter.number} label="Contact" aside={siteConfig.showAvailability ? siteConfig.availabilityShort : undefined} />

        <h2 id="contact-title" className="display mt-[clamp(2.5rem,6vw,5rem)] text-[clamp(3.6rem,11.5vw,13rem)] leading-[0.84]" aria-label={contact.headline.join(" ")}>
          <SplitText text={contact.headline[0]} className="block" />
          <SplitText text={contact.headline[1]} className="block pl-[0.5em]" delay={0.1} />
        </h2>

        <div className="mt-[clamp(3rem,7vw,6rem)] grid gap-14 lg:grid-cols-12 lg:gap-8">
          {/* direct */}
          <div className="lg:col-span-5">
            <Reveal>
              <p className="max-w-[42ch] text-[clamp(1.05rem,1.35vw,1.25rem)] leading-relaxed">{contact.lead}</p>
            </Reveal>

            <Reveal className="mt-10" delay={0.05}>
              <p className="label">Email</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <a href={`mailto:${siteConfig.email}`} className="link-u font-display text-[clamp(1.6rem,2.8vw,2.7rem)] leading-tight font-extrabold break-all">
                  {siteConfig.email}
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="press label inline-flex items-center gap-1.5 rounded-full border border-ink/40 px-3 py-2 transition-colors hover:bg-ink hover:text-volt"
                  aria-live="polite"
                >
                  {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </Reveal>

            <Reveal as="ul" className="mt-10" stagger={0.06} y={20}>
              {links.map((l) => (
                <li key={l.label} className="border-t border-ink/25">
                  <a href={l.href} target="_blank" rel="noreferrer" className="group flex items-center justify-between gap-4 py-4">
                    <span className="flex items-center gap-3">
                      <l.icon className="h-4 w-4" aria-hidden="true" />
                      <span className="text-[1.05rem] font-medium">{l.label}</span>
                      <span className="label hidden sm:inline">{l.detail}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" aria-hidden="true" />
                  </a>
                </li>
              ))}
              <li className="border-y border-ink/25">
                <button type="button" onClick={openResume} aria-haspopup="dialog" className="group flex w-full items-center justify-between gap-4 py-4 text-left">
                  <span className="flex items-center gap-3">
                    <span className="label rounded-[3px] border border-ink px-1 py-px text-[9px]">CV</span>
                    <span className="text-[1.05rem] font-medium">Résumé</span>
                    <span className="label hidden sm:inline">Preview</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" aria-hidden="true" />
                </button>
              </li>
            </Reveal>

            <Reveal className="mt-8 grid gap-3" delay={0.1}>
              {siteConfig.showAvailability ? (
                <p className="label inline-flex items-center gap-2.5">
                  <span className="status-dot" aria-hidden="true" />
                  {siteConfig.availabilityLabel}
                </p>
              ) : null}
              <p className="label">
                {siteConfig.location} · <LocalTime /> · I usually reply within a day
              </p>
            </Reveal>
          </div>

          {/* form */}
          <Reveal className="lg:col-span-6 lg:col-start-7" delay={0.1}>
            <form onSubmit={handleSubmit(onSubmit)} noValidate aria-label="Contact form" className="grid gap-8">
              <div className="grid gap-8 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className={LABEL}>
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Jane Smith"
                    className={field}
                    aria-invalid={errors.name ? true : undefined}
                    aria-describedby={errors.name ? "contact-name-error" : undefined}
                    {...register("name")}
                  />
                  <FieldError id="contact-name-error" message={errors.name?.message} />
                </div>
                <div>
                  <label htmlFor="contact-email" className={LABEL}>
                    Your email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    placeholder="jane@company.com"
                    className={field}
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={errors.email ? "contact-email-error" : undefined}
                    {...register("email")}
                  />
                  <FieldError id="contact-email-error" message={errors.email?.message} />
                </div>
              </div>
              <div>
                <label htmlFor="contact-message" className={LABEL}>
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  placeholder="Tell me about the role or project you have in mind…"
                  className={`${field} resize-y`}
                  aria-invalid={errors.message ? true : undefined}
                  aria-describedby={errors.message ? "contact-message-error" : undefined}
                  {...register("message")}
                />
                <FieldError id="contact-message-error" message={errors.message?.message} />
              </div>

              <div className="flex flex-wrap items-center gap-5">
                <Magnetic strength={0.25}>
                  <button
                    type="submit"
                    disabled={submitState === "sending" || submitState === "sent"}
                    className="press group inline-flex items-center gap-3 rounded-full bg-ink py-2 pr-2 pl-6 text-[15px] font-medium text-bone disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitState === "sending" ? "Sending…" : submitState === "sent" ? "Message sent" : "Send message"}
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-bone text-ink transition-transform duration-500 group-hover:rotate-[-20deg]">
                      {submitState === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </span>
                  </button>
                </Magnetic>
                <p className="label">Goes straight to my inbox</p>
              </div>

              {submitState === "sent" ? (
                <p className="flex items-start gap-2.5 rounded-[6px] bg-ink px-4 py-3.5 text-[15px] text-bone" role="status">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-volt" aria-hidden="true" />
                  Thank you — your message has been sent. I&apos;ll get back to you soon.
                </p>
              ) : null}
              {submitState === "activation" ? (
                <p className="flex items-start gap-2.5 rounded-[6px] bg-bone px-4 py-3.5 text-[15px] text-ink" role="status">
                  <MailWarning className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    The form is being activated right now — please send your message again in a minute, or email me directly at{" "}
                    <a href={`mailto:${siteConfig.email}`} className="font-semibold underline">
                      {siteConfig.email}
                    </a>
                    .
                  </span>
                </p>
              ) : null}
              {submitState === "failed" ? (
                <p className="flex items-start gap-2.5 rounded-[6px] border border-ink px-4 py-3.5 text-[15px] text-ink" role="alert">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Something went wrong while sending. Please email me directly at{" "}
                    <a href={`mailto:${siteConfig.email}`} className="font-semibold underline">
                      {siteConfig.email}
                    </a>
                    .
                  </span>
                </p>
              ) : null}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
