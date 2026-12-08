import { useState } from "react";
import { User, Mail, MessageSquare, Send, Loader2 } from "lucide-react";
import SocialLinks from "../components/SocialLinks";
import Komentar from "../components/Commentar";
import axios from "axios";

const fieldClass =
  "w-full border border-line bg-surface-deep py-3 pl-11 pr-4 text-sm text-ink placeholder:text-quiet transition-colors duration-200 ease-craft focus:border-accent";

const ContactPage = () => {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);

    try {
      const submitData = new FormData();
      submitData.append("name", formData.name);
      submitData.append("email", formData.email);
      submitData.append("message", formData.message);
      submitData.append("_subject", "Pesan Baru dari Website Portfolio");
      submitData.append("_captcha", "false");
      submitData.append("_template", "table");

      await axios.post("https://formsubmit.co/ajax/ekizulfarrachman@gmail.com", submitData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setFeedback({ type: "success", text: "Pesan Anda telah terkirim." });
      setFormData({ name: "", email: "", message: "" });
    } catch (error) {
      console.error("Gagal mengirim pesan:", error);
      setFeedback({
        type: "error",
        text: "Pesan tidak dapat dikirim. Periksa koneksi internetmu, lalu coba lagi.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="bg-surface px-[5%] lg:px-[10%] py-20 border-t border-line">
      <div className="mx-auto max-w-6xl space-y-10">
        <div className="space-y-4">
          <p className="flex items-center gap-3 text-xs uppercase tracking-[0.16em] text-quiet">
            <span className="h-px w-6 bg-line" aria-hidden="true" />
            Contact
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tightest">
            Hubungi Saya
          </h2>
          <p className="max-w-2xl text-sm sm:text-base text-muted leading-relaxed">
            Punya pertanyaan? Kirimi saya pesan, dan saya akan segera membalasnya.
          </p>
        </div>

        <div id="Contact" className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="border border-line bg-surface p-6 sm:p-8 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="contact-name" className="block text-xs uppercase tracking-[0.12em] text-quiet">
                  Nama
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-4 top-1/2 w-4 h-4 -translate-y-1/2 text-quiet"
                    aria-hidden="true"
                  />
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    placeholder="Nama Anda"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className={fieldClass}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="contact-email" className="block text-xs uppercase tracking-[0.12em] text-quiet">
                  Email
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-4 top-1/2 w-4 h-4 -translate-y-1/2 text-quiet"
                    aria-hidden="true"
                  />
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    placeholder="Email Anda"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className={fieldClass}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="contact-message" className="block text-xs uppercase tracking-[0.12em] text-quiet">
                  Pesan
                </label>
                <div className="relative">
                  <MessageSquare
                    className="pointer-events-none absolute left-4 top-4 w-4 h-4 text-quiet"
                    aria-hidden="true"
                  />
                  <textarea
                    id="contact-message"
                    name="message"
                    placeholder="Pesan Anda"
                    value={formData.message}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    rows={5}
                    className={`${fieldClass} resize-none`}
                    required
                  />
                </div>
              </div>

              {feedback && (
                <p
                  role={feedback.type === "error" ? "alert" : "status"}
                  className={`border p-3 text-xs leading-relaxed ${
                    feedback.type === "error"
                      ? "border-accent text-accent"
                      : "border-line text-ink"
                  }`}
                >
                  {feedback.text}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-11 w-full items-center justify-center gap-2 border border-accent text-sm font-medium text-accent transition-colors duration-200 ease-craft hover:border-accent-warm hover:text-accent-warm disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Mengirim</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Kirim Pesan</span>
                  </>
                )}
              </button>
            </form>

            <div className="border-t border-line pt-6">
              <SocialLinks />
            </div>
          </div>

          <div className="border border-line bg-surface p-6 sm:p-8">
            <Komentar />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactPage;
