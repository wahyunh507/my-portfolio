import { useState } from "react";
import { User, Mail, MessageSquare, Send } from "lucide-react";
import SocialLinks from "../components/SocialLinks";
import Komentar from "../components/Commentar";
import Swal from "sweetalert2";
import axios from "axios";
import { usePortfolioSettings } from "../hooks/usePortfolioSettings";

const ContactPage = () => {
  const { settings } = usePortfolioSettings();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formSubmitUrl = settings.email
      ? `https://formsubmit.co/${settings.email}`
      : null;

    if (!formSubmitUrl) {
      Swal.fire({
        title: "Contact email not configured",
        text: "Set a contact email in Dashboard > General Settings.",
        icon: "warning",
        confirmButtonColor: "#0284C7",
        background: "#1E293B",
        color: "#F8FAFC",
      });
      setIsSubmitting(false);
      return;
    }

    Swal.fire({
      title: "Sending message",
      html: "Please wait while your message is delivered.",
      allowOutsideClick: false,
      background: "#1E293B",
      color: "#F8FAFC",
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      const submitData = new FormData();
      submitData.append("name", formData.name);
      submitData.append("email", formData.email);
      submitData.append("message", formData.message);
      submitData.append("_subject", "New message from portfolio website");
      submitData.append("_captcha", "false");
      submitData.append("_template", "table");

      await axios.post(formSubmitUrl, submitData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      Swal.fire({
        title: "Message sent",
        text: "Thank you for reaching out. I will respond shortly.",
        icon: "success",
        confirmButtonColor: "#0284C7",
        background: "#1E293B",
        color: "#F8FAFC",
        timer: 2200,
        timerProgressBar: true,
      });

      setFormData({ name: "", email: "", message: "" });
    } catch (error) {
      if (error.request && error.request.status === 0) {
        Swal.fire({
          title: "Message sent",
          text: "Thank you for reaching out. I will respond shortly.",
          icon: "success",
          confirmButtonColor: "#0284C7",
          background: "#1E293B",
          color: "#F8FAFC",
          timer: 2200,
          timerProgressBar: true,
        });
        setFormData({ name: "", email: "", message: "" });
      } else {
        Swal.fire({
          title: "Delivery failed",
          text: "Something went wrong. Please try again later.",
          icon: "error",
          confirmButtonColor: "#0284C7",
          background: "#1E293B",
          color: "#F8FAFC",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="Contact"
      className="relative z-10 py-20 lg:py-24 border-t border-[#475569]/30"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-12 max-w-2xl">
          <p className="font-mono text-xs text-[#BAE6FD] mb-2">Contact</p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F8FAFC]">
            Get in touch
          </h2>
          <p className="mt-3 text-base text-[#94A3B8]">
            Open to engineering leadership roles, AI infrastructure consulting, and research collaborations.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Direct message + social links */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-[#1E293B] border border-[#475569]/50 p-6 sm:p-7">
              <h3 className="text-lg font-medium text-[#F8FAFC]">Send a message</h3>
              <p className="mt-1 text-sm text-[#94A3B8]">
                Direct inquiries go straight to my inbox.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-sm font-medium text-[#CBD5E1]">
                    Name
                  </label>
                  <div className="relative">
                    <User
                      className="absolute left-3.5 top-3 w-4 h-4 text-[#64748B]"
                      strokeWidth={1.5}
                    />
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      placeholder="Your name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      required
                      className="w-full h-10 pl-10 pr-3.5 rounded-lg bg-[#0F172A] border border-[#475569]/60 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none transition-colors duration-150 disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-sm font-medium text-[#CBD5E1]">
                    Email
                  </label>
                  <div className="relative">
                    <Mail
                      className="absolute left-3.5 top-3 w-4 h-4 text-[#64748B]"
                      strokeWidth={1.5}
                    />
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      placeholder="you@company.com"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      required
                      className="w-full h-10 pl-10 pr-3.5 rounded-lg bg-[#0F172A] border border-[#475569]/60 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none transition-colors duration-150 disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-message" className="block text-sm font-medium text-[#CBD5E1]">
                    Message
                  </label>
                  <div className="relative">
                    <MessageSquare
                      className="absolute left-3.5 top-3 w-4 h-4 text-[#64748B]"
                      strokeWidth={1.5}
                    />
                    <textarea
                      id="contact-message"
                      name="message"
                      placeholder="Project scope, role details, or research topic"
                      value={formData.message}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      required
                      rows={4}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-[#0F172A] border border-[#475569]/60 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none transition-colors duration-150 resize-y min-h-[112px] disabled:opacity-50"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" strokeWidth={1.5} />
                  <span>{isSubmitting ? "Sending..." : "Send message"}</span>
                </button>
              </form>
            </div>

            <SocialLinks
              githubUrl={settings.github_url}
              linkedinUrl={settings.linkedin_url}
              email={settings.email}
            />
          </div>

          {/* Public guestbook / comments */}
          <div className="lg:col-span-7">
            <Komentar />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactPage;
