import React, { useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { Newspaper, Sun, Moon, ShieldCheck, Database, Eye, Mail, ChevronRight, ExternalLink, CalendarDays } from 'lucide-react';

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const staggerItem = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

const PAGES = {
  '/api': {
    title: 'API Documentation',
    emoji: '⚡',
    sections: [
      { heading: 'Getting Started', content: 'Our REST API allows you to integrate sentiment analysis into your own applications. All endpoints return JSON and require authentication via API key.' },
      { heading: 'Authentication', content: 'Include your API key in the Authorization header: Authorization: Bearer YOUR_API_KEY. Get your key from the Settings page after signing up.' },
      { heading: 'Endpoints', content: 'POST /api/analyze — Analyze text sentiment\nGET /api/articles — Fetch analyzed articles\nGET /api/entities — Get entity data\nGET /api/trends — Get sentiment trends' },
      { heading: 'Rate Limits', content: 'Free tier: 100 requests/day. Pro tier: 10,000 requests/day. Enterprise: Unlimited.' },
    ]
  },
  '/jobs': {
    title: 'Careers',
    emoji: '🚀',
    sections: [
      { heading: 'Join Our Team', content: 'We\'re building the future of news intelligence in Malaysia. Join us if you\'re passionate about AI, NLP, and making information accessible.' },
      { heading: 'Open Positions', content: '• Senior AI Engineer — Full-time, Kuantan\n• Rust Backend Developer — Contract, Remote\n• Media Analyst (BM/EN) — Full-time, Cyberjaya\n• Security Ops Architect — Full-time, Remote' },
      { heading: 'Benefits', content: '• Flexible remote work\n• Learning budget\n• Health insurance\n• Equipment allowance\n• Annual team retreats' },
    ]
  },
    '/privacy': {
    title: 'Privacy Policy',
    emoji: '🔒',
    updatedAt: '5 December 2026',
    sections: [
      { heading: 'Who is responsible', content: 'MY News Sentiment is a university research project associated with Universiti Malaysia Pahang Al-Sultan Abdullah (UMPSA). This notice explains how the project handles personal information when you use the website and its services. The repository does not identify a formal data controller or legal operator. Please contact the project team if you need that identity confirmed.' },
      { heading: 'Information we handle', content: 'If you create an account, we process information you provide such as your name, email address or phone number, password (stored as a bcrypt hash), profile details, preferences and authentication identifiers. When you use signed-in features, the service may store bookmarks, searches, saved settings, article views, shares, exports, alert rules and related activity linked to your account. Public news articles and their analysis are also stored in the service database; article text may include names and other information already present in the source material. The web app stores a JWT session token and some settings in browser local storage. Do not use a shared device without signing out.' },
      { heading: 'How we use information', content: 'We use account information to create and secure accounts, provide requested features, remember settings, respond to support requests, and help detect abuse or technical problems. Article content is processed to classify sentiment, identify entities, and present trends. Operational request counts and response times are tracked in server memory for service monitoring; the code reviewed does not persist those counters as an account-level analytics profile. The codebase includes Firebase Analytics initialization, but we could not verify whether it is enabled in the live production configuration or what consent controls are applied. We do not use account activity for advertising.' },
      { heading: 'Service providers and transfers', content: 'The website is hosted on Vercel; the API runs on Render and application records are stored in MongoDB Atlas. Firebase Authentication is used for Google sign-in. Firebase Analytics may be used if configured. Email is sent through the SMTP provider configured for the service; when production SMTP credentials are absent, the code falls back to Ethereal test email, which is not a real delivery service. These providers may process technical information such as IP address, device/browser data, service logs, or authentication events under their own terms. The project has not published a complete provider list or confirmed the hosting/data regions. Data may be processed outside Malaysia; consult provider privacy notices for their practices.' },
      { heading: 'Cookies, storage and analytics', content: 'The web app stores a JWT session token in browser local storage and keeps some guest settings locally. Firebase Authentication and Google sign-in may use cookies or similar technologies to complete authentication. Firebase Analytics code is present, but production activation and consent behavior are unverified. You can sign out and clear site storage in your browser to remove local session data from that device.' },
      { heading: 'Retention and deletion', content: 'Account records and related feature data are kept while needed to operate the service. The code includes automatic expiry for read notifications after 30 days; it does not define a general retention period for accounts, article activity, searches, or support communications. A data-export feature is present in Settings, but we found no self-service account-deletion route. You may request access, correction, export, or deletion by contacting the project team. Requests may require identity verification, and some information may need to be retained for security or legal reasons. A deletion request is not complete until the team confirms it.' },
      { heading: 'Security', content: 'The code hashes account passwords with bcrypt and sets common HTTP security headers. Production services use HTTPS endpoints and JWT-based authentication. These measures reduce risk, but no internet service can be guaranteed completely secure. We could not verify the exact TLS version, database encryption-at-rest settings, key management, backup schedule, or incident-response process from the repository. We therefore do not claim specific TLS 1.3 or AES-256 configurations.' },
      { heading: 'Children and sensitive information', content: 'This research service is intended for general news analysis and is not designed for children. Do not submit highly sensitive personal information through text-analysis tools. News articles may contain information about identifiable people; analysis reflects text patterns and does not verify allegations or make decisions about individuals.' },
      { heading: 'Your choices and rights', content: 'You can update some profile and preference information in Settings, sign out, and use the available data-export feature. Malaysian data protection law may provide rights such as access and correction, depending on whether the Act applies to the project’s processing. To make a request, contact the project team using the contact details on the site. We could not verify a monitored privacy-specific email address or a self-service deletion process in the codebase.' },
      { heading: 'Changes and contact', content: 'This notice may change when the service or its data practices change. The review date below indicates when this page was revised; it is not a legal certification. For a privacy question or request, use the site’s Contact page and identify it as a privacy matter. The Contact page lists support@mynewssentiment.com, but the project has not verified that the mailbox is actively monitored. Its web form currently displays a success message without sending the message to a backend. Do not send sensitive personal information through that form; use the listed address only after confirming it is monitored. A formal controller identity and privacy contact should be added once confirmed.' },
    ]
  }
};

// ── Navbar ──
const Navbar = ({ isDark, toggleTheme, navigate }) => (
  <motion.nav
    className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-[#0f0f0f]/80 border-b border-[#eee] dark:border-[#2a2a2a]"
    initial={{ y: -80 }} animate={{ y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
  >
    <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
        <Newspaper className="w-5 h-5 text-accent" />
        <span>MY News <span className="text-accent">Sentiment</span></span>
      </Link>
      <div className="hidden md:flex items-center gap-8 text-sm text-gray-600 dark:text-gray-400">
        <Link to="/features" className="hover:text-accent transition-colors">Features</Link>
        <Link to="/pricing" className="hover:text-accent transition-colors">Pricing</Link>
        <Link to="/about" className="hover:text-accent transition-colors">About</Link>
        <Link to="/contact" className="hover:text-accent transition-colors">Contact</Link>
      </div>
      <div className="flex items-center gap-3">
        <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-[#1a1a1a] transition-colors">
          {isDark ? <Sun className="w-4 h-4 text-gray-400" /> : <Moon className="w-4 h-4 text-gray-600" />}
        </button>
        <Link to="/login" className="hidden sm:inline-flex text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-accent transition-colors">
          Log in
        </Link>
        <motion.button
          onClick={() => navigate('/register')}
          className="px-4 py-2 text-sm font-medium text-white bg-accent rounded-lg hover:bg-blue-700 transition-colors"
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
        >
          Get Started
        </motion.button>
      </div>
    </div>
  </motion.nav>
);

// ── Footer ──
const Footer = () => (
  <footer className="border-t border-[#eee] dark:border-[#2a2a2a] bg-white dark:bg-[#0f0f0f]">
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-1">
          <div className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white mb-3">
            <Newspaper className="w-5 h-5 text-accent" />
            <span>MY News Sentiment</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">AI-powered sentiment analysis for Malaysian news.</p>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Product</h4>
          <div className="flex flex-col gap-2 text-sm text-gray-500 dark:text-gray-400">
            <Link to="/features" className="hover:text-accent transition-colors">Features</Link>
            <Link to="/pricing" className="hover:text-accent transition-colors">Pricing</Link>
            <Link to="/api" className="hover:text-accent transition-colors">API</Link>
          </div>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Company</h4>
          <div className="flex flex-col gap-2 text-sm text-gray-500 dark:text-gray-400">
            <Link to="/about" className="hover:text-accent transition-colors">About</Link>
            <Link to="/contact" className="hover:text-accent transition-colors">Contact</Link>
            <Link to="/jobs" className="hover:text-accent transition-colors">Careers</Link>
          </div>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Legal</h4>
          <div className="flex flex-col gap-2 text-sm text-gray-500 dark:text-gray-400">
            <Link to="/privacy" className="hover:text-accent transition-colors">Privacy</Link>
          </div>
        </div>
      </div>
      <div className="mt-12 pt-8 border-t border-[#eee] dark:border-[#2a2a2a] text-center text-sm text-gray-400">
        © 2026 MY News Sentiment. All rights reserved.
      </div>
    </div>
  </footer>
);

const StaticPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const toggleTheme = () => setTheme(isDark ? 'light' : 'dark');

  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);

  const page = PAGES[location.pathname] || PAGES['/api'];

  return (
    <div className="min-h-screen bg-[#fafaf9] dark:bg-[#0f0f0f] transition-colors">
      <Navbar isDark={isDark} toggleTheme={toggleTheme} navigate={navigate} />

      {location.pathname === '/privacy' ? (
        <main className="privacy-page relative overflow-hidden pt-24 pb-20 px-5 sm:px-8">
          <div className="pointer-events-none absolute inset-0 opacity-[0.38] dark:opacity-[0.16]" aria-hidden="true" style={{backgroundImage:'radial-gradient(#8f8071 0.7px, transparent 0.7px)',backgroundSize:'18px 18px'}}/>
          <div className="relative mx-auto max-w-6xl">
            <div className="mb-8 flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.18em] text-gray-500 dark:text-gray-400">
              <Link to="/" className="hover:text-accent">Home</Link><ChevronRight size={12}/><span>Legal</span><ChevronRight size={12}/><span className="text-accent">Privacy</span>
            </div>
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_250px]">
              <article className="min-w-0">
                <header className="mb-10 border-y-2 border-gray-900 py-7 dark:border-gray-200">
                  <div className="mb-3 flex flex-wrap items-center gap-3 text-[10px] font-mono uppercase tracking-[0.18em] text-gray-500 dark:text-gray-400">
                    <span className="text-accent">MY News Sentiment</span><span>Legal notice</span>
                  </div>
                  <h1 className="font-['Playfair_Display'] text-4xl font-bold tracking-tight text-gray-950 dark:text-gray-50 sm:text-6xl">Privacy <span className="font-normal italic text-accent">Policy</span></h1>
                  <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-600 dark:text-gray-300">A plain-language account of what this research service handles, what we could verify, and where our current information is incomplete.</p>
                  <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-gray-300 pt-4 text-[10px] font-mono uppercase tracking-[0.12em] text-gray-500 dark:border-gray-700 dark:text-gray-400">
                    <span className="inline-flex items-center gap-2"><CalendarDays size={13}/> Last reviewed: {page.updatedAt}</span>
                    <span>Applies to the website and API</span>
                    <button onClick={()=>window.print()} className="inline-flex items-center gap-1.5 text-accent hover:underline"><ExternalLink size={12}/> Print / save copy</button>
                  </div>
                </header>
                <div className="privacy-prose space-y-0 divide-y divide-gray-200 border-y border-gray-200 dark:divide-gray-800 dark:border-gray-800">
                  {page.sections.map((sec,i)=>(
                    <section key={sec.heading} id={`privacy-${i+1}`} className="grid gap-3 py-6 sm:grid-cols-[48px_1fr] sm:gap-5">
                      <span className="font-mono text-[10px] tracking-[0.12em] text-accent">{String(i+1).padStart(2,'0')}</span>
                      <div><h2 className="mb-2 font-['Playfair_Display'] text-xl font-bold text-gray-900 dark:text-gray-100 sm:text-2xl">{sec.heading}</h2>
                        <p className="max-w-3xl whitespace-pre-line text-sm leading-7 text-gray-700 dark:text-gray-300">{sec.content}</p></div>
                    </section>
                  ))}
                </div>
                <div className="mt-8 border-l-[3px] border-accent bg-[#f3eee5] p-4 text-xs leading-relaxed text-gray-700 dark:bg-[#1b1916] dark:text-gray-300">
                  <strong className="font-semibold text-gray-900 dark:text-gray-100">Transparency note.</strong> This notice describes practices visible in the application code and configuration reviewed. The project team still needs to confirm the formal data controller, live analytics setting, processor regions, retention schedule, and monitored privacy contact before this can be treated as a complete legal notice.
                </div>
              </article>
              <aside className="hidden lg:block">
                <div className="sticky top-24 border-l border-gray-300 pl-5 dark:border-gray-700">
                  <p className="mb-4 text-[10px] font-mono uppercase tracking-[0.18em] text-accent">On this page</p>
                  <nav className="space-y-3">{page.sections.map((sec,i)=><a key={sec.heading} href={`#privacy-${i+1}`} className="block text-xs leading-relaxed text-gray-600 transition-colors hover:text-accent dark:text-gray-400">{String(i+1).padStart(2,'0')} &nbsp; {sec.heading}</a>)}</nav>
                  <div className="mt-7 border-t border-gray-200 pt-4 text-[10px] leading-relaxed text-gray-500 dark:border-gray-700 dark:text-gray-400">Questions? Use the contact page to reach the project team.</div>
                </div>
              </aside>
            </div>
          </div>
          <style>{`@media print{.privacy-page{padding-top:20px!important;background:#fff!important}.privacy-page aside,.privacy-page button,nav{display:none!important}.privacy-prose section{break-inside:avoid}body{background:#fff!important;color:#111!important}}`}</style>
        </main>
      ) : (
        <>
          <motion.header className="pt-32 pb-12 px-6 text-center" initial="hidden" animate="visible" variants={staggerContainer}>
            <motion.span variants={staggerItem} className="text-5xl mb-4 block">{page.emoji}</motion.span>
            <motion.h1 variants={staggerItem} className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">{page.title}</motion.h1>
          </motion.header>
          <section className="pb-20 px-6"><div className="max-w-3xl mx-auto">
            <motion.div className="space-y-8" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}>
              {page.sections.map((sec, i) => <motion.div key={i} className="p-6 bg-white dark:bg-[#1a1a1a] border border-[#eee] dark:border-[#2a2a2a] rounded-sm" variants={staggerItem}><h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">{sec.heading}</h2><p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line">{sec.content}</p></motion.div>)}
            </motion.div>
          </div></section>
        </>
      )}

      <Footer />
    </div>
  );
};

export default StaticPage;
