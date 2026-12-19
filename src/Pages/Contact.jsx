import { useState } from "react";
import { User, Mail, MessageSquare, Send, Loader2 } from "lucide-react";
import SocialLinks from "../components/SocialLinks";
import Komentar from "../components/Commentar";
import TurnstileWidget from "../components/TurnstileWidget";
import { hasTurnstileKey } from "../site/turnstileKey";
import { api } from "../api";
import useSiteSettings from "../site/settingsStore";

const fieldClass =
  "w-full border border-line-control bg-surface-deep py-3 pl-11 pr-4 text-sm text-ink placeholder:text-quiet transition-colors duration-200 ease-craft focus:border-accent";

const ContactPage = () => {
  const settings = useSiteSettings();
  const contactEmail = settings.connect.contactEmail;
  const [formData, setFormData] = useState({ name: "", email: "", message: "", website: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [widgetState, setWidgetState] = useState("loading");
  const needsToken = hasTurnstileKey();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!contactEmail) {
      setFeedback({ type: "error", text: "Destination email is not configured." });
      return;
    }
    if (needsToken && !turnstileToken) {
      setFeedback({ type: "error", text: "Complete the verification and try again." });
      return;
    }

    setIsSubmitting(true);

    try {
      await api.post("/api/contact", {
        name: formData.name,
        email: formData.email,
        message: formData.message,
        website: formData.website,
        turnstileToken,
      });

      setFeedback({ type: "success", text: "Your message has been sent." });
      setFormData({ name: "", email: "", message: "", website: "" });
    } catch (error) {
      setFeedback({
        type: "error",
        text:
          error.message === "Message could not be delivered"
            ? "The message could not be delivered to the destination email. Try again later."
            : "The message could not be sent. Check your internet connection and try again.",
      });
    } finally {
      setIsSubmitting(false);
      // Token Turnstile sekali pakai: minta widget menerbitkan yang baru.
      setTurnstileToken("");
      setResetKey((key) => key + 1);
    }
  };

  return (
    <section className="border-t border-line bg-surface px-[3%] py-20 lg:px-[14%]">
      <div className="space-y-12">
        <div className="space-y-4">
          <p className="flex items-center gap-3 font-display text-xs font-extrabold uppercase leading-none tracking-tight2 text-quiet">
            <span className="h-px w-6 bg-line" aria-hidden="true" />
            Contact
          </p>
          <h2 className="font-display text-3xl font-black uppercase leading-heading tracking-tighter sm:text-4xl sm:leading-heading lg:text-[44px] lg:leading-[1.05]">
            Contact Me
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Have a question? Send me a message and I will get back to you soon.
          </p>
        </div>

        <div id="Contact" className="space-y-10">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
            <div className="border border-line bg-surface p-7 sm:p-10">
              <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label htmlFor="contact-name" className="block text-sm font-medium text-muted">
                  Name
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-quiet"
                    aria-hidden="true"
                  />
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    placeholder="Your name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className={fieldClass}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="contact-email" className="block text-sm font-medium text-muted">
                  Email
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-quiet"
                    aria-hidden="true"
                  />
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    placeholder="Your email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className={fieldClass}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="contact-message" className="block text-sm font-medium text-muted">
                  Message
                </label>
                <div className="relative">
                  <MessageSquare
                    className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-quiet"
                    aria-hidden="true"
                  />
                  <textarea
                    id="contact-message"
                    name="message"
                    placeholder="Your message"
                    value={formData.message}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    rows={5}
                    className={`${fieldClass} resize-none`}
                    required
                  />
                </div>
              </div>

              <TurnstileWidget
                onVerify={setTurnstileToken}
                onStatus={setWidgetState}
                resetKey={resetKey}
              />
              {needsToken && widgetState === "loading" && !turnstileToken && (
                <p className="text-xs text-quiet" role="status">
                  Preparing verification.
                </p>
              )}

              <div aria-hidden="true" className="absolute -left-[9999px]">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formData.website}
                  onChange={handleChange}
                />
              </div>

              {feedback && (
                <p
                  role={feedback.type === "error" ? "alert" : "status"}
                  className={`border p-3 text-xs leading-relaxed ${
                    feedback.type === "error" ? "border-accent text-accent" : "border-line text-ink"
                  }`}
                >
                  {feedback.text}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting || !contactEmail || (needsToken && !turnstileToken)}
                className="inline-flex h-11 w-full items-center justify-center gap-2 border border-accent text-sm font-medium text-accent transition-colors duration-200 ease-craft hover:bg-accentbright hover:border-accentbright hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Send Message</span>
                  </>
                )}
              </button>
              </form>
            </div>

            <div className="border border-line bg-surface p-7 sm:p-10">
              <Komentar />
            </div>
          </div>

          <div className="border-t border-line pt-8">
            <SocialLinks links={settings.connect.links} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactPage;
