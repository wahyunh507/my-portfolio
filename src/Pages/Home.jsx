import { useState, useEffect, useCallback, memo, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { Github, Linkedin, Mail, ArrowRight } from "lucide-react";
import { usePortfolioSettings, parseSubtitleWords } from "../hooks/usePortfolioSettings";
import SettingsSkeleton from "../components/SettingsSkeleton";
import CyberHeroIllustration from "../components/CyberHeroIllustration";

const TYPING_SPEED = 75;
const ERASING_SPEED = 40;
const PAUSE_DURATION = 2200;

function extractLeadSentence(text) {
  if (!text) return "";
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  if (sentences.length <= 2) return text;
  const firstTwo = `${sentences[0]} ${sentences[1]}`;
  return firstTwo.length <= 260 ? firstTwo : sentences[0];
}

const Home = () => {
  const { settings, loading } = usePortfolioSettings();
  const words = useMemo(
    () => parseSubtitleWords(settings.hero_subtitle),
    [settings.hero_subtitle]
  );
  const techStack = useMemo(
    () => (settings.skills_json || []).slice(0, 5).map((s) => s.language).filter(Boolean),
    [settings.skills_json]
  );
  const socialLinks = useMemo(() => {
    const links = [];
    if (settings.linkedin_url) {
      links.push({ icon: Linkedin, link: settings.linkedin_url, label: "LinkedIn profile" });
    }
    if (settings.github_url) {
      links.push({ icon: Github, link: settings.github_url, label: "GitHub profile" });
    }
    if (settings.email) {
      links.push({ icon: Mail, link: `mailto:${settings.email}`, label: "Send email" });
    }
    return links;
  }, [settings.github_url, settings.linkedin_url, settings.email]);

  const [text, setText] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const [wordIndex, setWordIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);

  useEffect(() => {
    setText("");
    setCharIndex(0);
    setWordIndex(0);
    setIsTyping(true);
  }, [settings.hero_subtitle]);

  const handleTyping = useCallback(() => {
    const currentWords = words.length ? words : ["AI Product & Project Manager"];
    const activeWord = currentWords[wordIndex] || currentWords[0];
    if (isTyping) {
      if (charIndex < activeWord.length) {
        setText((prev) => prev + activeWord[charIndex]);
        setCharIndex((prev) => prev + 1);
      } else {
        setTimeout(() => setIsTyping(false), PAUSE_DURATION);
      }
    } else if (charIndex > 0) {
      setText((prev) => prev.slice(0, -1));
      setCharIndex((prev) => prev - 1);
    } else {
      setWordIndex((prev) => (prev + 1) % currentWords.length);
      setIsTyping(true);
    }
  }, [charIndex, isTyping, wordIndex, words]);

  useEffect(() => {
    const timeout = setTimeout(handleTyping, isTyping ? TYPING_SPEED : ERASING_SPEED);
    return () => clearTimeout(timeout);
  }, [handleTyping, isTyping]);

  const sameAs = [settings.github_url, settings.linkedin_url].filter(Boolean);
  const leadSummary = useMemo(() => extractLeadSentence(settings.about_text), [settings.about_text]);

  return (
    <>
      <Helmet>
        <title>
          {settings.hero_title} — {settings.hero_subtitle.split("|")[0].trim()}
        </title>
        <meta name="description" content={settings.about_text.slice(0, 160)} />
        <meta name="robots" content="index, follow" />
        <meta property="og:title" content={`${settings.hero_title} — Portfolio`} />
        <meta property="og:description" content={settings.about_text.slice(0, 160)} />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: settings.hero_title,
            jobTitle: settings.hero_subtitle.split("|")[0].trim(),
            ...(sameAs.length ? { sameAs } : {}),
          })}
        </script>
      </Helmet>

      <section
        id="Home"
        className="relative z-10 min-h-screen flex items-center pt-24 pb-16 lg:pt-28 lg:pb-24"
      >
        <div className="max-w-6xl w-full mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left content column */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-[#111827] border border-slate-700/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] text-xs text-[#CBD5E1] font-mono">
                <span className="w-2 h-2 rounded-full bg-[#F97316]" aria-hidden="true" />
                <span>MEng Student at PENS · Founder, Funa.id</span>
              </div>

              {loading ? (
                <SettingsSkeleton lines={2} className="max-w-md" />
              ) : (
                <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-tight leading-[1.06] text-[#F8FAFC]">
                  {settings.hero_title}
                </h1>
              )}

              <div className="min-h-[32px] flex items-center">
                {loading ? (
                  <div className="h-6 w-64 bg-[#111827] rounded-md" />
                ) : (
                  <p className="text-lg sm:text-xl font-medium text-[#38BDF8]">
                    <span>{text}</span>
                    <span
                      className="inline-block w-0.5 h-5 bg-[#F97316] ml-1 align-middle animate-caret"
                      aria-hidden="true"
                    />
                  </p>
                )}
              </div>

              <div className="text-base text-[#CBD5E1] leading-relaxed max-w-xl">
                {loading ? <SettingsSkeleton lines={3} /> : <p>{leadSummary}</p>}
              </div>

              {techStack.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {techStack.map((tech, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 rounded-md bg-[#111827] border border-slate-700/50 font-mono text-xs text-[#38BDF8]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              {/* Warm coral primary CTA + slate/sky secondary CTA */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#Portofolio"
                  className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-[#F97316] hover:bg-[#FB923C] text-[#0B1120] text-sm font-semibold transition-colors duration-150"
                >
                  <span>View Projects</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </a>
                <a
                  href="#Resume"
                  className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-[#111827] hover:bg-[#1E293B] border border-slate-700/60 hover:border-[#38BDF8]/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] text-[#F8FAFC] text-sm font-medium transition-colors duration-150"
                >
                  <span>Explore Resume</span>
                </a>
              </div>

              {socialLinks.length > 0 && (
                <div className="flex items-center gap-3 pt-2">
                  {socialLinks.map(({ icon: Icon, link, label }) => (
                    <a
                      key={label}
                      href={link}
                      target={link.startsWith("mailto:") ? undefined : "_blank"}
                      rel={link.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                      aria-label={label}
                      className="w-9 h-9 rounded-lg bg-[#111827] border border-slate-700/50 hover:border-[#38BDF8]/50 flex items-center justify-center text-[#94A3B8] hover:text-[#F8FAFC] transition-colors duration-150"
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.5} />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Right visual column — preserves all 3 hero_visual_config modes */}
            <div className="lg:col-span-6">
              {settings.hero_visual_config?.mode === "animated_dashboard" ||
              !settings.hero_visual_config?.mode ? (
                <CyberHeroIllustration config={settings.hero_visual_config} />
              ) : (
                <div className="rounded-2xl bg-[#111827] border border-slate-700/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] p-4">
                  <img
                    src={
                      settings.hero_visual_config?.mode === "custom_upload" &&
                      settings.hero_illustration_url
                        ? settings.hero_illustration_url
                        : "/Animation1.gif"
                    }
                    alt={
                      settings.hero_visual_config?.mode === "custom_upload" &&
                      settings.hero_illustration_url
                        ? "Hero system illustration"
                        : "Engineering workflow visual"
                    }
                    className="w-full h-auto object-contain rounded-xl"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default memo(Home);
