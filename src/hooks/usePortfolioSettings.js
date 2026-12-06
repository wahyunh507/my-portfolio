import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../supabase';

export const DEFAULT_PUBLICATIONS = [
  {
    title: 'Simulasi dan Analisis Perbandingan Kinerja Sistem Lalu Lintas untuk Kendaraan Ambulans Darurat',
    venue: 'Research Publication',
    year: '',
  },
  {
    title: 'Digital Twin System for Smart Buildings Integrated with Blockchain and Mixed Reality Technology',
    venue: 'Research Publication',
    year: '',
  },
  {
    title: 'Smart Attendance and Performance Monitoring for Cleaning Services using Integrated ERP-Blockchain and Mobile AI',
    venue: 'Research Publication',
    year: '',
  },
  {
    title: 'Development of an Automated Jar Testing System Based on the Internet of Things (IoT) with 3D Web Visualization',
    venue: 'Research Publication',
    year: '',
  },
  {
    title: 'ERP Platform for Supply Chain Operational System Using LoRa and Blockchain Technology',
    venue: 'Research Publication',
    year: '',
  },
];

export const DEFAULT_CERTIFICATIONS = [
  { title: 'DigitalTalent Scholarship — Cloud Computing Training', issuer: 'Alibaba Cloud Academy' },
  { title: 'MikroTik Certified Network Associate (MTCNA)', issuer: 'MikroTik' },
  { title: 'AWS Cloud Practitioner Essentials', issuer: 'Dicoding / AWS' },
  { title: 'MagangHub Software Engineer', issuer: 'KEMENAKER' },
  { title: 'Leadership & Entrepreneurship Training', issuer: 'PENS' },
  { title: 'Learn Basic Web Programming', issuer: 'Dicoding' },
  { title: 'IT Support', issuer: 'Dicoding' },
  { title: 'Technical Support Fundamentals', issuer: '' },
  { title: 'Software Quality Control Tester', issuer: '' },
];

export const DEFAULT_HONORS = [
  { title: 'Top 50 Selected Founders', issuer: 'EKRAFTECH SUMMIT 2026: Founders Arena' },
  { title: 'UI Incubate 2026 — Research-Based Startup Incubation', issuer: 'Universitas Indonesia (DIRBT UI)' },
  { title: '1st Place Winner', issuer: 'Final Project Competition (FPC) 2024 (Informatics Engineering, PENS)' },
  { title: 'Solo Entrepreneur Fighter Award', issuer: 'Wirausaha Merdeka' },
  { title: 'Semifinalist — Science Project & Innovation 2024', issuer: 'Institut Teknologi Sepuluh Nopember (ITS)' },
  { title: 'Semifinalist — Indonesian Vocational Olympiad (Scientific Papers)', issuer: 'Universitas Sebelas Maret (UNS)' },
];

export const DEFAULT_PORTFOLIO_SETTINGS = {
  id: 1,
  hero_title: 'Wahyu Nur Hidayat',
  hero_subtitle: 'AI Product & Project Manager | AI Engineer | Full Stack Dev | System Analyst',
  about_text:
    'Applied Informatics graduate student and engineer specializing in IoT, Digital Twin, and DevOps AI. Focused on building agentic-system automation with OpenClaw for on-premise (local-network) AI infrastructure covering automated VM provisioning, orchestration, and ChatOps-driven control of servers, IoT devices, and attendance workflows. Experienced in multi-platform app development (Flutter/Laravel), REST API integration, and smart-device automation (Tuya Cloud), backed by networking (MTCNA) and cloud (Alibaba Cloud, AWS Practitioner) foundations. Ready to contribute to Industry 4.0, smart building, and on-premise AI infrastructure projects.',
  skills_json: [
    { icon: '', language: 'Flutter' },
    { icon: '', language: 'Laravel' },
    { icon: '', language: 'ERPNext' },
    { icon: '', language: 'Metabase' },
    { icon: '', language: 'IoT / Home Assistant' },
    { icon: '', language: 'Digital Twin' },
    { icon: '', language: 'WebXR / VR' },
    { icon: '', language: 'MikroTik MTCNA' },
    { icon: '', language: 'Proxmox' },
    { icon: '', language: 'VMware / vCenter' },
    { icon: '', language: 'OpenClaw' },
    { icon: '', language: 'Ollama AI' },
    { icon: '', language: 'Docker' },
    { icon: 'reactjs.svg', language: 'React' },
    { icon: 'nodejs.svg', language: 'Node.js' },
    { icon: 'tailwind.svg', language: 'Tailwind CSS' },
  ],
  publications_json: DEFAULT_PUBLICATIONS,
  certifications_json: DEFAULT_CERTIFICATIONS,
  honors_json: DEFAULT_HONORS,
  email: 'wahyunurhidayatwhy@gmail.com',
  github_url: '',
  linkedin_url: 'https://www.linkedin.com/in/wahyu-nur-hidayat14',
  profile_image_url: null,
  cv_url: null,
  favicon_url: null,
  hero_illustration_url: null,
  hero_visual_config: {},
};

export const DEFAULT_HERO_CONFIG = {
  mode: 'animated_dashboard',
  title_top: 'PENS CAMPUS - DIGITAL TWIN MODEL',
  status_badge: 'SENSOR S1-S24 ONLINE',
  devops_title: 'AI DevOps & Automation Cluster',
  devops_subtitle: 'AGENTIC WORKFLOWS - OpenClaw',
  iot_title: 'IoT & Edge Devices',
  iot_chip: 'ESP8266 / Tuya',
  throughput_label: '912 Mbps',
  brand_watermark: 'FUNASYNC',
  initials: 'WNH',
  animation_speed: 'normal',
};

export function parseSubtitleWords(subtitle) {
  if (!subtitle) return [DEFAULT_PORTFOLIO_SETTINGS.hero_subtitle];
  return subtitle.split('|').map((s) => s.trim()).filter(Boolean);
}

const DEFAULT_FAVICON = '/favicon.svg';

function applyFavicon(url) {
  const links = document.querySelectorAll("link[rel~='icon']");
  if (!links.length) {
    const link = document.createElement('link');
    link.rel = 'icon';
    link.href = url || DEFAULT_FAVICON;
    document.head.appendChild(link);
    return;
  }
  links.forEach((link) => {
    link.href = url || DEFAULT_FAVICON;
  });
}

export function usePortfolioSettings() {
  const [settings, setSettings] = useState(DEFAULT_PORTFOLIO_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from('portfolio_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    if (fetchError) {
      setError(fetchError.message);
      setSettings(DEFAULT_PORTFOLIO_SETTINGS);
    } else if (data) {
      setSettings({
        ...DEFAULT_PORTFOLIO_SETTINGS,
        ...data,
        skills_json:
          Array.isArray(data.skills_json) && data.skills_json.length > 0
            ? data.skills_json
            : DEFAULT_PORTFOLIO_SETTINGS.skills_json,
        publications_json:
          Array.isArray(data.publications_json) && data.publications_json.length > 0
            ? data.publications_json
            : DEFAULT_PUBLICATIONS,
        certifications_json:
          Array.isArray(data.certifications_json) && data.certifications_json.length > 0
            ? data.certifications_json
            : DEFAULT_CERTIFICATIONS,
        honors_json:
          Array.isArray(data.honors_json) && data.honors_json.length > 0
            ? data.honors_json
            : DEFAULT_HONORS,
      });
    } else {
      setSettings(DEFAULT_PORTFOLIO_SETTINGS);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  useEffect(() => {
    applyFavicon(settings.favicon_url);
  }, [settings.favicon_url]);

  return { settings, loading, error, refetch: fetchSettings };
}
