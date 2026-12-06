import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion, useInView, useScroll, useTransform, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { siReact, siNodedotjs, siMongodb, siFastapi, siSocketdotio, siTailwindcss, siPython } from 'simple-icons';
import {
  BarChart3, Network, TrendingUp, ShieldCheck, Brain, FileDown,
  Search, Zap, LineChart, Sun, Moon, ArrowRight, Play, Newspaper,
  ChevronRight, Star, Globe, Clock, X, Plus, Check,
  GraduationCap, Building2, Target, BookOpen
} from 'lucide-react';

// Google Fonts: JetBrains Mono for data/numbers
const MONO_FONT_LINK = document.createElement('link');
MONO_FONT_LINK.href = 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;700&display=swap';
MONO_FONT_LINK.rel = 'stylesheet';
if (!document.querySelector('link[href*="JetBrains+Mono"]')) document.head.appendChild(MONO_FONT_LINK);

// ── Animation Variants ──
const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
};
const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.1 } },
};
const staggerItem = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
};
const scaleIn = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
};

// ── Animated Counter ──
const AnimatedCounter = ({ target, suffix = '', prefix = '' }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!isInView) return;
    const duration = 2000, steps = 60, interval = duration / steps;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = Math.min(step / steps, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setCount(Math.round(target * eased));
      if (step >= steps) {
        clearInterval(timer);
        setDone(true);
      }
    }, interval);
    return () => clearInterval(timer);
  }, [isInView, target]);

  return (
    <motion.span
      ref={ref}
      className="font-['Playfair_Display'] text-4xl font-bold text-ink dark:text-paper"
      animate={done ? { scale: [1, 1.05, 1] } : {}}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      {prefix}{count.toLocaleString()}{suffix}
    </motion.span>
  );
};

// ── Animated Section ──
const AnimatedSection = ({ children, className, id, variants = fadeInUp }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const reduceMotion = useReducedMotion();
  return (
    <motion.section ref={ref} id={id} className={className}
      initial={reduceMotion ? false : 'hidden'}
      animate={reduceMotion || isInView ? 'visible' : 'hidden'}
      variants={reduceMotion ? undefined : variants}>
      {children}
    </motion.section>
  );
};

// ── FAQ Item ──
const FAQItem = ({ question, answer, index }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      className={`border overflow-hidden transition-colors ${isOpen ? 'border-accent border-l-4' : 'border-ink/10 dark:border-paper/10'}`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-6 py-4 cursor-pointer text-sm font-medium text-ink dark:text-paper hover:bg-ink/5 dark:hover:bg-paper/5 transition-colors text-left"
      >
        {question}
        <motion.span
          className="text-accent flex-shrink-0 ml-4"
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <Plus className="w-4 h-4" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <p className="px-6 pb-4 text-sm text-ink-muted dark:text-ink-faint leading-relaxed font-sans">{answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ── Navbar ──
const Navbar = ({ isDark, toggleTheme, navigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <motion.nav
        className="fixed top-0 left-0 right-0 z-50 bg-paper/90 dark:bg-paper-dark/90 border-b-2 border-ink dark:border-paper"
        initial={{ y: -80 }} animate={{ y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-baseline gap-2 no-underline">
            <span className="font-display font-bold text-lg text-ink dark:text-paper leading-none">MY News <span className="italic text-accent">Sentiment</span></span>
            <span className="hidden sm:inline text-[10px] tracking-[0.18em] text-ink-muted dark:text-ink-faint uppercase">· Est. 2026</span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-[13px] tracking-wider uppercase text-ink-muted dark:text-ink-faint">
            <a href="#features" className="hover:text-accent transition-colors">Features</a>
            <Link to="/api-docs" className="hover:text-accent transition-colors">Docs</Link>
            <Link to="/pricing" className="hover:text-accent transition-colors">Pricing</Link>
            <Link to="/about" className="hover:text-accent transition-colors">About</Link>
            <Link to="/contact" className="hover:text-accent transition-colors">Contact</Link>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggleTheme} className="p-2 rounded-sm hover:bg-ink/5 dark:hover:bg-paper/10 transition-colors">
              {isDark ? <Sun className="w-4 h-4 text-ink-faint" /> : <Moon className="w-4 h-4 text-ink-muted" />}
            </button>
            <Link to="/login" className="hidden sm:inline-flex text-sm font-medium text-ink dark:text-paper hover:text-accent transition-colors">
              Log in
            </Link>
            <motion.button
              onClick={() => navigate('/register')}
              className="editorial-interactive hidden sm:inline-flex px-4 py-2 text-sm font-semibold text-paper bg-ink dark:bg-paper dark:text-ink hover:bg-accent dark:hover:bg-accent dark:hover:text-paper transition-colors"
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            >
              Subscribe
            </motion.button>
            {/* Hamburger button - mobile only */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 hover:bg-ink/5 dark:hover:bg-paper/10 transition-colors"
              aria-label="Toggle menu"
            >
              <AnimatePresence mode="wait">
                {mobileMenuOpen ? (
                  <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                    <X className="w-5 h-5 text-ink dark:text-paper" />
                  </motion.div>
                ) : (
                  <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                    <svg className="w-5 h-5 text-ink dark:text-paper" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            className="fixed inset-0 z-40 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Backdrop */}
            <motion.div
              className="absolute inset-0 bg-black/20"
              onClick={() => setMobileMenuOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            {/* Menu panel */}
            <motion.div
              className="absolute top-16 left-0 right-0 bg-paper dark:bg-paper-dark border-b border-ink/10 dark:border-paper/10"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex flex-col px-6 py-4 space-y-1">
                {[
                  { label: 'Features', href: '#features', isAnchor: true },
                  { label: 'Docs', to: '/api-docs' },
                  { label: 'Pricing', to: '/pricing' },
                  { label: 'About', to: '/about' },
                  { label: 'Contact', to: '/contact' },
                ].map((item, i) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.3 }}
                  >
                    {item.isAnchor ? (
                      <a
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="block py-3 text-sm font-medium text-ink dark:text-paper hover:text-accent transition-colors"
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link
                        to={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className="block py-3 text-sm font-medium text-ink dark:text-paper hover:text-accent transition-colors"
                      >
                        {item.label}
                      </Link>
                    )}
                  </motion.div>
                ))}
                <motion.div
                  className="pt-3 mt-2 border-t border-ink/10 dark:border-paper/10 flex flex-col gap-3"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.25 }}
                >
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2 text-sm font-medium text-ink dark:text-paper hover:text-accent transition-colors"
                  >
                    Log in
                  </Link>
                  <button
                    onClick={() => { setMobileMenuOpen(false); navigate('/register'); }}
                    className="w-full py-3 text-sm font-semibold text-paper bg-ink dark:bg-paper dark:text-ink hover:bg-accent dark:hover:bg-accent dark:hover:text-paper transition-colors"
                  >
                    Get Started
                  </button>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// ── Footer ──
const Footer = () => (
  <footer className="border-t border-ink/10 dark:border-paper/10">
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-1">
          <div className="flex items-baseline gap-2 text-lg font-display font-bold text-ink dark:text-paper mb-3">
            <span>MY News <span className="italic text-accent">Sentiment</span></span>
          </div>
          <p className="text-sm text-ink-muted dark:text-ink-faint font-sans">AI-powered sentiment analysis for Malaysian news.</p>
        </div>
        <div>
          <h4 className="text-[10px] uppercase tracking-[0.2em] text-ink-muted dark:text-ink-faint font-sans mb-4">Product</h4>
          <div className="flex flex-col gap-2 text-sm text-ink-muted dark:text-ink-faint font-sans">
            <Link to="/features" className="hover:text-accent transition-colors">Features</Link>
            <Link to="/pricing" className="hover:text-accent transition-colors">Pricing</Link>
            <Link to="/api-docs" className="hover:text-accent transition-colors">API</Link>
          </div>
        </div>
        <div>
          <h4 className="text-[10px] uppercase tracking-[0.2em] text-ink-muted dark:text-ink-faint font-sans mb-4">Company</h4>
          <div className="flex flex-col gap-2 text-sm text-ink-muted dark:text-ink-faint font-sans">
            <Link to="/about" className="hover:text-accent transition-colors">About</Link>
            <Link to="/changelog" className="hover:text-accent transition-colors">Changelog</Link>
            <Link to="/contact" className="hover:text-accent transition-colors">Contact</Link>
            <Link to="/jobs" className="hover:text-accent transition-colors">Careers</Link>
          </div>
        </div>
        <div>
          <h4 className="text-[10px] uppercase tracking-[0.2em] text-ink-muted dark:text-ink-faint font-sans mb-4">Legal</h4>
          <div className="flex flex-col gap-2 text-sm text-ink-muted dark:text-ink-faint font-sans">
            <Link to="/privacy" className="hover:text-accent transition-colors">Privacy</Link>
          </div>
        </div>
      </div>
      <div className="mt-12 pt-8 border-t border-ink/10 dark:border-paper/10 text-center text-xs text-ink-muted dark:text-ink-faint font-sans">
        © 2026 MY News Sentiment. All rights reserved.
      </div>
    </div>
  </footer>
);

// ── News Ticker (Bloomberg/CNN style) ──
const NewsTicker = () => {
  const [articles, setArticles] = useState([]);
  const [isLive, setIsLive] = useState(false);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    let alive = true;
    fetch('https://mynewsa-api.onrender.com/api/v1/public/articles?limit=8')
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => { if (alive && Array.isArray(data.articles) && data.articles.length) { setArticles(data.articles.filter(a => a.title)); setIsLive(true); } })
      .catch(() => { if (alive) { setArticles([]); setIsLive(false); } });
    return () => { alive = false; };
  }, []);
  const sentimentColor = { Positive: 'bg-[#9A493D]', Negative: 'bg-[#64796D]', Neutral: 'bg-[#B38B42]' };
  const safetyFilter = /\b(nude|nudes|sexual(ly)?|rape|raped|porn|pornographic|suicide|self-harm|child abuse|schoolgirls)\b/i;
  const displayArticles = articles.filter(a => !safetyFilter.test(`${a.title||''} ${a.description||''}`));
  const items = displayArticles.length ? (reduceMotion ? displayArticles.slice(0,4) : [...displayArticles, ...displayArticles]) : [];
  return (
    <div className="relative overflow-hidden border-y border-[#332E28] bg-[#171512] text-[#F4F0E8]">
      <style>{`@keyframes ticker-scroll{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}.ticker-track{animation:ticker-scroll 72s linear infinite}.ticker-track:hover{animation-play-state:paused}@media(prefers-reduced-motion:reduce){.ticker-track{animation:none!important;transform:none!important}}`}</style>
      <div className="flex min-h-[58px] items-stretch">
        <div className={`z-10 flex shrink-0 flex-col justify-center border-r border-[#F4F0E8]/20 px-4 sm:px-6 ${isLive ? 'bg-[#8F342A]' : 'bg-[#39342D]'}`}>
          <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em]">{items.length ? 'Latest articles' : 'News desk'}</span>
          <span className="mt-1 text-[8px] uppercase tracking-[0.14em] text-[#F4F0E8]/65">{items.length ? 'From indexed feed' : 'No suitable headlines'}</span>
        </div>
        <div className="min-w-0 flex-1 overflow-hidden" aria-label={isLive ? 'Recent indexed Malaysian news articles' : 'News feed unavailable'}>
          {items.length ? <div className={`ticker-track flex w-max items-center ${reduceMotion ? 'flex-wrap w-full' : ''}`}>
            {items.map((item,i)=><a key={`${item._id||item.url}-${i}`} href={item.url||'#'} target="_blank" rel="noreferrer" className="flex max-w-[360px] items-center gap-3 border-r border-[#F4F0E8]/10 px-5 py-3 no-underline hover:bg-white/5 sm:max-w-[460px]">
              <span className={`h-2 w-2 shrink-0 ${sentimentColor[item.sentiment]||'bg-[#B38B42]'}`} />
              <span className="min-w-0"><span className="block truncate text-[11px] font-medium leading-5 text-[#F4F0E8]">{item.title}</span><span className="mt-0.5 block truncate font-mono text-[8px] uppercase tracking-[0.12em] text-[#C8BFB1]">{item.source||'News source'} · {item.sentiment||'Unclassified'}</span></span>
            </a>)}
          </div> : <div className="flex h-full items-center px-5 text-[10px] uppercase tracking-[0.12em] text-[#C8BFB1]">Recent headlines are temporarily unavailable. No sample headlines are shown as live.</div>}
        </div>
      </div>
    </div>
  );
};

// ── Newsroom editorial image section ──
const NewsroomDeskAnchor = () => (
  <AnimatedSection className="relative overflow-hidden border-y border-ink/10 dark:border-paper/10" variants={fadeInUp}>
    <div className="absolute inset-0" aria-hidden="true">
      <img src="/images/newsroom-signal-wall.jpg" alt="" className="h-full w-full object-cover object-center" loading="lazy" />
      <div className="absolute inset-0 bg-[#090908]/55" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#090908]/85 via-[#090908]/45 to-[#090908]/20" />
    </div>
    <div className="relative mx-auto flex min-h-[360px] max-w-6xl items-end px-6 py-14 sm:min-h-[440px] sm:py-20">
      <div className="max-w-2xl border-l-[3px] border-[#D4A574] pl-6 sm:pl-9">
        <p className="mb-3 font-sans text-[10px] uppercase tracking-[0.24em] text-[#D4A574]">Newsroom signal / indexed feed</p>
        <h2 className="mb-4 font-['Playfair_Display'] text-3xl font-bold leading-tight text-[#F4F0E8] sm:text-5xl">Every story leaves a trace.</h2>
        <p className="max-w-xl font-sans text-sm leading-relaxed text-[#E2DED5] sm:text-base">Sources, topics and sentiment meet in one readable editorial view.</p>
      </div>
    </div>
  </AnimatedSection>
);

// ── Landing Heatmap (MapLibre GL) ──
const LandingHeatmap = () => {
  const mapContainer = useRef(null);
  const mapRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All states');
  const [selectedState, setSelectedState] = useState(null);
  const stateGeometries = useRef({});
  const stateFeatureIds = useRef({});
  const selectedStateId = useRef(null);
  const focusState = (state) => {
    setSelectedState(state);
    const map=mapRef.current; const geometry=stateGeometries.current[state]; if(!map||!geometry)return;
    const nextId=stateFeatureIds.current[state]; if(selectedStateId.current!==null)map.setFeatureState({source:'states',id:selectedStateId.current},{selected:false});
    if(nextId!==undefined){map.setFeatureState({source:'states',id:nextId},{selected:true});selectedStateId.current=nextId;}
    const points=[]; const walk=(v)=>{if(Array.isArray(v)&&typeof v[0]==='number'&&typeof v[1]==='number')points.push(v);else if(Array.isArray(v))v.forEach(walk);}; walk(geometry.coordinates);
    if(points.length){const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]); map.fitBounds([[Math.min(...xs),Math.min(...ys)],[Math.max(...xs),Math.max(...ys)]],{padding:45,maxZoom:6,duration:650});}
  };

  const sampleData = [
    { state: 'Selangor', avgSentiment: 0.15, articleCount: 93 },
    { state: 'Kuala Lumpur', avgSentiment: 0.22, articleCount: 87 },
    { state: 'Johor', avgSentiment: -0.08, articleCount: 45 },
    { state: 'Penang', avgSentiment: 0.31, articleCount: 38 },
    { state: 'Pahang', avgSentiment: 0.00, articleCount: 9 },
    { state: 'Perak', avgSentiment: 0.12, articleCount: 28 },
    { state: 'Sabah', avgSentiment: -0.15, articleCount: 22 },
    { state: 'Sarawak', avgSentiment: 0.05, articleCount: 19 },
    { state: 'Kedah', avgSentiment: -0.22, articleCount: 15 },
    { state: 'Kelantan', avgSentiment: -0.18, articleCount: 12 },
    { state: 'Terengganu', avgSentiment: 0.08, articleCount: 11 },
    { state: 'Melaka', avgSentiment: 0.19, articleCount: 14 },
    { state: 'Negeri Sembilan', avgSentiment: 0.03, articleCount: 10 },
    { state: 'Perlis', avgSentiment: -0.05, articleCount: 6 },
    { state: 'Putrajaya', avgSentiment: 0.25, articleCount: 8 },
    { state: 'Labuan', avgSentiment: 0.00, articleCount: 3 },
  ];
  const dataByState = useMemo(() => Object.fromEntries(sampleData.map((d)=>[d.state,d])), []);
  const visibleData = activeFilter === 'All states' ? sampleData : sampleData.filter((d)=>{
    const label=d.avgSentiment>0.1?'Positive':d.avgSentiment>-0.1?'Neutral':'Negative';
    return label===activeFilter;
  });
  const mapColors = {Positive:'#B66B57',Neutral:'#C59A55',Negative:'#778B84'};

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;
    setMapError(false);
    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
      center: [109.5, 4.0], zoom: 5.2, attributionControl: false,
      interactive: true, cooperativeGestures: true,
    });
    map.scrollZoom.disable(); map.boxZoom.disable(); map.dragRotate.disable(); map.keyboard.disable();
    mapRef.current=map;
    let popup=null; let hoveredId=null;
    const stateNameNormalize={'W.P. Kuala Lumpur':'Kuala Lumpur','W.P. Putrajaya':'Putrajaya','W.P. Labuan':'Labuan','Pulau Pinang':'Penang'};
    const onLoad=async()=>{
      try{
        const res=await fetch('/data/malaysia-states.geojson');
        if(!res.ok) throw new Error('GeoJSON load failed '+res.status);
        const geojson=await res.json();
        geojson.features.forEach((f,i)=>{
          const raw=f.properties.state||f.properties.name||'';
          const state=stateNameNormalize[raw]||raw;
          f.properties.state=state; f.id=i; stateGeometries.current[state]=f.geometry; stateFeatureIds.current[state]=i;
          const d=dataByState[state]; f.properties.sentiment=d?d.avgSentiment:null; f.properties.articleCount=d?d.articleCount:0;
        });
        map.addSource('states',{type:'geojson',data:geojson});
        map.addLayer({id:'state-fills',type:'fill',source:'states',paint:{
          'fill-color':['case',['==',['get','sentiment'],null],'#B8B1A4',['>', ['get','sentiment'],0.1],mapColors.Positive,['>', ['get','sentiment'],-0.1],mapColors.Neutral,mapColors.Negative],
          'fill-opacity':0.72,
        }});
        map.addLayer({id:'state-borders',type:'line',source:'states',paint:{'line-color':'#F7F3EB','line-width':1.1,'line-opacity':0.9}});
        map.addLayer({id:'state-hover',type:'line',source:'states',paint:{'line-color':['case',['boolean',['feature-state','selected'],false],'#8F342A','#27231F'],'line-width':['case',['boolean',['feature-state','selected'],false],3.2,['boolean',['feature-state','hovered'],false],2.2,0]}});
        popup=new maplibregl.Popup({closeButton:false,closeOnClick:false,offset:12,className:'landing-map-popup'});
        map.on('click','state-fills',(e)=>{if(!e.features?.length)return;const feature=e.features[0];setSelectedState(feature.properties.state);if(selectedStateId.current!==null)map.setFeatureState({source:'states',id:selectedStateId.current},{selected:false});map.setFeatureState({source:'states',id:feature.id},{selected:true});selectedStateId.current=feature.id;});
        map.on('mouseenter','state-fills',()=>{map.getCanvas().style.cursor='pointer';});
        map.on('mouseleave','state-fills',()=>{map.getCanvas().style.cursor='';});
        map.on('mousemove','state-fills',(e)=>{
          if(!e.features?.length)return;
          const feature=e.features[0];
          if(hoveredId!==null)map.setFeatureState({source:'states',id:hoveredId},{hovered:false});
          hoveredId=feature.id;map.setFeatureState({source:'states',id:hoveredId},{hovered:true});
          const state=feature.properties.state; const d=dataByState[state];
          const sentiment=d?.avgSentiment??null; const label=sentiment===null?'No data':sentiment>0.1?'Positive':sentiment>-0.1?'Neutral':'Negative';
          const color=sentiment===null?'#77716A':mapColors[label];
          popup.setLngLat(e.lngLat).setHTML(`<div style="font:12px Inter,sans-serif;min-width:145px"><b style="font-size:11px;letter-spacing:.12em;text-transform:uppercase">${state}</b><div style="margin-top:7px;color:${color};font-weight:700">${label}</div><div style="margin-top:4px;color:#68635C">${d?d.articleCount:0} articles · ${sentiment===null?'—':sentiment.toFixed(2)}</div></div>`).addTo(map);
        });
        map.on('mouseleave','state-fills',()=>{if(hoveredId!==null)map.setFeatureState({source:'states',id:hoveredId},{hovered:false});hoveredId=null;popup?.remove();});
        map.once('idle',()=>{setMapReady(true);map.resize();});
      }catch(err){console.error('Landing heatmap failed:',err);setMapError(true);}
    };
    map.on('load',onLoad);
    map.on('error',(e)=>{console.error('Landing map tile/style error:',e.error||e);if(!map.isStyleLoaded())setMapError(true);});
    return()=>{popup?.remove();map.remove();mapRef.current=null;};
  },[dataByState]);

  return (
    <AnimatedSection className="coverage-section relative overflow-hidden border-t border-ink/10 dark:border-paper/10 py-20 px-6" variants={staggerContainer}>
      <div className="absolute top-5 left-6 section-number text-ink-faint dark:text-ink-faint">06 / Geography</div>
      <div className="relative mx-auto max-w-6xl">
        <motion.div variants={staggerItem} className="mb-10 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <div><p className="mb-3 text-[10px] font-sans uppercase tracking-[0.24em] text-accent">Malaysia, by state</p>
            <h2 className="font-['Playfair_Display'] text-4xl sm:text-5xl font-bold leading-tight text-ink dark:text-paper">The national<br/><span className="italic font-normal text-accent">mood, mapped.</span></h2></div>
          <p className="max-w-md text-sm leading-relaxed text-ink-muted dark:text-ink-faint md:pb-1">Interactive map with an illustrative sample snapshot across 13 states and 3 federal territories.</p>
        </motion.div>
        <div className="grid gap-0 border border-ink/15 dark:border-paper/15 lg:grid-cols-[1fr_300px]">
          <motion.div variants={staggerItem} className="relative min-h-[340px] bg-[#E8E0D1] dark:bg-[#171512]">
            <div ref={mapContainer} className="h-[340px] w-full sm:h-[430px]" role="application" aria-label="Interactive Malaysia sentiment map" />
            {!mapReady&&<div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#F4F0E8]/70 dark:bg-[#171512]/70"><div className="text-center"><div className="mx-auto mb-3 h-7 w-7 animate-spin border-2 border-accent border-t-transparent"/><p className="text-[10px] uppercase tracking-[0.18em] text-ink-muted dark:text-ink-faint">{mapError?'Map unavailable':'Loading Malaysia map'}</p></div></div>}
            <div className="absolute bottom-3 left-3 bg-paper/90 dark:bg-[#171512]/90 px-3 py-2 text-[9px] uppercase tracking-[0.12em] text-ink-muted dark:text-ink-faint">DOSM state boundaries · CARTO basemap</div>
          </motion.div>
          <motion.aside variants={staggerItem} className="flex flex-col border-t border-ink/15 bg-[#FBF8F1] dark:bg-[#171512] dark:border-paper/15 lg:border-l lg:border-t-0">
            <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4 dark:border-paper/10"><h3 className="font-['Playfair_Display'] text-lg font-bold text-ink dark:text-paper">State signals</h3><span className="text-[9px] font-mono uppercase tracking-[0.15em] text-ink-muted dark:text-ink-faint">Sample data · illustrative</span></div>
            <div className="flex flex-wrap gap-1.5 border-b border-ink/10 px-4 py-3 dark:border-paper/10">{['All states','Positive','Neutral','Negative'].map((f)=><button key={f} onClick={()=>setActiveFilter(f)} className={`px-2 py-1 text-[9px] uppercase tracking-[0.1em] border transition-colors ${activeFilter===f?'border-accent text-accent':'border-transparent text-ink-muted dark:text-ink-faint hover:border-ink/20'}`}>{f}</button>)}</div>
            <div className="divide-y divide-ink/10 dark:divide-paper/10 lg:max-h-[270px] lg:overflow-y-auto">{visibleData.slice(0,8).map((d,i)=>{const sentiment=d.avgSentiment>0.1?'Positive':d.avgSentiment>-0.1?'Neutral':'Negative';return <button type="button" key={d.state} onClick={()=>focusState(d.state)} aria-pressed={selectedState===d.state} className={`flex w-full items-center gap-3 px-5 py-3 text-left transition-colors ${selectedState===d.state?'bg-[#EDE2D0] dark:bg-[#29231B]':'hover:bg-[#F2ECE1] dark:hover:bg-[#211D18]'}`}><span className="w-6 font-mono text-[10px] text-ink-faint">{String(i+1).padStart(2,'0')}</span><span className="h-2 w-2 shrink-0" style={{backgroundColor:mapColors[sentiment]}}/><span className="min-w-0 flex-1 truncate text-sm text-ink dark:text-paper">{d.state}</span><span className="font-mono text-[10px] text-ink-muted dark:text-ink-faint">{d.articleCount}</span></button>})}</div>
            <div className="mt-auto grid grid-cols-3 border-t border-ink/10 dark:border-paper/10">{[['Positive',mapColors.Positive],['Neutral',mapColors.Neutral],['Negative',mapColors.Negative]].map(([label,color])=><div key={label} className="flex items-center justify-center gap-1.5 px-2 py-3"><i className="h-2 w-2" style={{backgroundColor:color}}/><span className="text-[8px] uppercase tracking-[0.1em] text-ink-muted dark:text-ink-faint">{label}</span></div>)}</div>
          </motion.aside>
        </div>
      </div>
      <style>{`.landing-map-popup .maplibregl-popup-content{background:#FAF8F3;border:1px solid rgba(26,26,26,.15);border-radius:0;box-shadow:none;padding:10px 12px}.landing-map-popup .maplibregl-popup-tip{border-top-color:#FAF8F3;border-bottom-color:#FAF8F3}`}</style>
    </AnimatedSection>
  );
};

// ── Live article-to-insight editorial case study ──
const ArticleCaseStudy = () => {
  const [articles,setArticles]=useState([]); const [active,setActive]=useState(0); const [loading,setLoading]=useState(true);
  useEffect(()=>{let alive=true;fetch('https://mynewsa-api.onrender.com/api/v1/public/articles?limit=6').then(r=>r.ok?r.json():Promise.reject()).then(d=>{if(alive)setArticles((d.articles||[]).filter(a=>a.title).slice(0,6));}).catch(()=>{if(alive)setArticles([]);}).finally(()=>{if(alive)setLoading(false);});return()=>{alive=false;};},[]);
  const safetyFilter=/\b(nude|nudes|sexual(ly)?|rape|raped|porn|pornographic|suicide|self-harm|child abuse|schoolgirls)\b/i;
  const safeArticles=articles.filter(a=>!safetyFilter.test(`${a.title||''} ${a.description||''}`));
  const article=safeArticles[active];
  const sentiment=article?.sentiment||'Unclassified';
  const sentimentClass=sentiment.toLowerCase()==='positive'?'text-[#28614D] border-[#28614D]/40':sentiment.toLowerCase()==='negative'?'text-[#963F34] border-[#963F34]/40':'text-[#8B6B25] border-[#8B6B25]/40';
  return <AnimatedSection className="relative overflow-hidden border-t border-[#F4F0E8]/15 bg-[#171512] px-6 py-20 text-[#F4F0E8]" variants={staggerContainer}>
    <div className="absolute top-5 left-6 font-mono text-[9px] uppercase tracking-[0.2em] text-[#D4A574]">05 / From article to signal</div>
    <div className="relative mx-auto max-w-6xl">
      <div className="mb-9 grid gap-5 md:grid-cols-[1fr_320px] md:items-end"><div><p className="mb-3 font-mono text-[9px] uppercase tracking-[0.22em] text-[#D4A574]">A story, examined</p><h2 className="font-['Playfair_Display'] text-4xl font-bold leading-tight sm:text-5xl">One headline.<br/><span className="italic font-normal text-[#D4A574]">A traceable signal.</span></h2></div><p className="max-w-sm text-sm leading-relaxed text-[#D0C9BD]">See how the system records the article’s source, publication time and sentiment label. This is analysis of the article—not a verdict on the people or events it describes.</p></div>
      <div className="grid border border-[#F4F0E8]/20 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-h-[310px] border-b border-[#F4F0E8]/20 p-6 sm:p-9 lg:border-b-0 lg:border-r">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3"><span className="font-mono text-[9px] uppercase tracking-[0.17em] text-[#D4A574]">Indexed article · public feed</span>{article&&<span className={`border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.15em] ${sentimentClass}`}>{sentiment}</span>}</div>
          {loading?<div className="animate-pulse space-y-4"><div className="h-7 w-5/6 bg-white/10"/><div className="h-7 w-2/3 bg-white/10"/><div className="h-3 w-1/3 bg-white/10"/></div>:article?<><h3 className="max-w-3xl font-['Playfair_Display'] text-2xl font-bold leading-snug sm:text-4xl">{article.title}</h3><p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#D0C9BD]">{article.description||'The source feed did not provide a separate article summary.'}</p><div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#F4F0E8]/15 pt-4 font-mono text-[9px] uppercase tracking-[0.12em] text-[#BBB2A5]"><span>{article.source||'Unknown source'}</span><span>{article.publishedAt?new Date(article.publishedAt).toLocaleDateString('en-MY',{day:'numeric',month:'short',year:'numeric'}):'Publication date unavailable'}</span>{article.url&&<a href={article.url} target="_blank" rel="noreferrer" className="text-[#D4A574] underline underline-offset-4">Read original ↗</a>}</div></>:<div className="flex min-h-[220px] flex-col justify-center"><p className="font-['Playfair_Display'] text-2xl font-bold">Article preview unavailable</p><p className="mt-3 max-w-lg text-sm leading-relaxed text-[#D0C9BD]">The public feed could not be reached. No example article is substituted for live source material.</p></div>}
        </div>
        <aside className="flex flex-col"><div className="border-b border-[#F4F0E8]/15 px-5 py-4"><p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#D4A574]">Reading the record</p></div><div className="grid flex-1 grid-cols-[32px_1fr] content-center gap-x-3 gap-y-6 px-5 py-6 text-sm"><span className="font-mono text-[10px] text-[#D4A574]">01</span><span><b className="block text-[#F4F0E8]">Source</b><small className="text-[#BBB2A5]">Publisher retained with the article</small></span><span className="font-mono text-[10px] text-[#D4A574]">02</span><span><b className="block text-[#F4F0E8]">Publication</b><small className="text-[#BBB2A5]">Timestamp from the indexed record</small></span><span className="font-mono text-[10px] text-[#D4A574]">03</span><span><b className="block text-[#F4F0E8]">Sentiment label</b><small className="text-[#BBB2A5]">Model output; review article context</small></span></div>
          {safeArticles.length>1&&<div className="grid grid-cols-2 border-t border-[#F4F0E8]/15"><button onClick={()=>setActive((active+safeArticles.length-1)%safeArticles.length)} className="px-4 py-3 text-left font-mono text-[9px] uppercase tracking-[0.13em] text-[#D4A574] hover:bg-white/5">← Previous</button><button onClick={()=>setActive((active+1)%safeArticles.length)} className="border-l border-[#F4F0E8]/15 px-4 py-3 text-right font-mono text-[9px] uppercase tracking-[0.13em] text-[#D4A574] hover:bg-white/5">Next →</button></div>}
          <div className="border-t border-[#F4F0E8]/10 px-5 py-3 font-mono text-[8px] uppercase tracking-[0.13em] text-[#AAA093]">{safeArticles.length?`Article ${active+1} of ${safeArticles.length} · loaded from API`:'No suitable article available'}</div>
        </aside>
      </div>
    </div>
  </AnimatedSection>;
};

// ── Technology Stack Bar ──
const TechStackBar = () => {
  const tech = [
    {name:'React',icon:siReact,color:'#61DAFB'}, {name:'Node.js',icon:siNodedotjs,color:'#5FA04E'},
    {name:'MongoDB',icon:siMongodb,color:'#47A248'}, {name:'FastAPI',icon:siFastapi,color:'#009688'},
    {name:'Malaya NLP',wordmark:'MY',color:'#A94B3C'}, {name:'Socket.IO',icon:siSocketdotio,color:'#010101'},
    {name:'Tailwind CSS',icon:siTailwindcss,color:'#06B6D4'}, {name:'Python',icon:siPython,color:'#3776AB'},
  ];
  return (
    <AnimatedSection className="stack-editorial-section relative overflow-hidden border-t border-ink/10 dark:border-paper/10 py-14 px-6" variants={staggerContainer}>
      <div className="absolute top-4 left-6 section-number text-ink-faint dark:text-ink-faint">07 / The toolkit</div>
      <div className="mx-auto max-w-6xl">
        <motion.div variants={staggerItem} className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div><p className="mb-2 text-[10px] font-sans uppercase tracking-[0.22em] text-accent">The newsroom engine</p>
            <h2 className="font-['Playfair_Display'] text-3xl sm:text-4xl font-bold text-ink dark:text-paper">Built to read at scale.</h2></div>
          <p className="max-w-md text-sm leading-relaxed text-ink-muted dark:text-ink-faint">A focused stack connecting collection, language analysis, and live editorial views.</p>
        </motion.div>
        <motion.div variants={staggerItem} className="grid grid-cols-2 border-l border-t border-ink/15 dark:border-paper/15 sm:grid-cols-4">
          {tech.map((t)=>(<div key={t.name} className="group flex min-h-[86px] items-center gap-3 border-b border-r border-ink/15 bg-[#FBF8F1]/90 px-4 py-4 transition-colors hover:bg-[#F0E8DA] dark:border-paper/15 dark:bg-[#171512]/90 dark:hover:bg-[#211D18] sm:px-5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center text-[#34312D] dark:text-[#F4F0E8]" aria-hidden="true">
              {t.icon ? <svg viewBox="0 0 24 24" className="h-7 w-7 transition-transform duration-200 group-hover:scale-110" fill={t.color}><path d={t.icon.path}/></svg> : <span className="font-mono text-[11px] font-bold tracking-tight" style={{color:t.color}}>{t.wordmark}</span>}
            </span>
            <span className="text-xs sm:text-sm font-medium tracking-wide text-ink dark:text-paper">{t.name}</span>
          </div>))}
        </motion.div>
      </div>
    </AnimatedSection>
  );
};

const FeatureArtwork = ({index}) => {
  const titles=['Sentiment distribution','Entity relationship map','Topic movement','Source comparison','Editorial summary','Export format'];
  const colors=['#C67A62','#D4A574','#82928B'];
  if(index===0)return <div className="grid grid-cols-3 gap-px border border-[#F4F0E8]/20 bg-[#F4F0E8]/20">{['Positive','Neutral','Negative'].map((x,i)=><div key={x} className="bg-[#201D18] px-3 py-3"><i className="mb-2 block h-1 w-7" style={{background:colors[i]}}/><span className="font-mono text-[8px] uppercase tracking-[.12em] text-[#DED6C9]">{x}</span></div>)}</div>;
  if(index===1)return <svg viewBox="0 0 480 96" className="h-24 w-full border border-[#F4F0E8]/15 bg-[#201D18]" role="img" aria-label="Illustrative entity relationship diagram"><g stroke="#8D7961" strokeWidth="1"><path d="M80 48 190 25M80 48 190 72M190 25 320 48M190 72 320 48M320 48 420 25M320 48 420 72"/></g><g fill="#D4A574"><circle cx="80" cy="48" r="8"/><circle cx="190" cy="25" r="6"/><circle cx="190" cy="72" r="6"/><circle cx="320" cy="48" r="8"/><circle cx="420" cy="25" r="6"/><circle cx="420" cy="72" r="6"/></g><g fill="#D8D0C5" fontSize="8" fontFamily="monospace"><text x="48" y="86">PERSON</text><text x="158" y="13">ORGANISATION</text><text x="292" y="86">TOPIC</text><text x="390" y="13">PLACE</text></g></svg>;
  if(index===2)return <div className="space-y-2 border border-[#F4F0E8]/15 bg-[#201D18] p-3">{['Public policy','Cost of living','Technology','Education'].map((x,i)=><div key={x} className="grid grid-cols-[1fr_70px] items-center gap-3 border-b border-[#F4F0E8]/10 pb-2 last:border-0 last:pb-0"><span className="truncate text-[9px] text-[#DED6C9]">{x}</span><span className="h-1" style={{background:`linear-gradient(90deg,${colors[i%3]} ${38+i*12}%,#514A40 ${38+i*12}%)`}}/></div>)}</div>;
  if(index===3)return <div className="grid grid-cols-3 border-l border-t border-[#F4F0E8]/15 bg-[#201D18]">{['Source A','Source B','Source C'].map((x,i)=><div key={x} className="border-b border-r border-[#F4F0E8]/15 p-3"><span className="font-mono text-[8px] uppercase text-[#D4A574]">{x}</span><div className="mt-3 space-y-1"><i className="block h-1 w-full" style={{background:colors[i]}}/><i className="block h-1 w-2/3 bg-[#655D51]"/><i className="block h-1 w-4/5 bg-[#655D51]"/></div></div>)}</div>;
  if(index===4)return <div className="border-l-2 border-[#D4A574] bg-[#201D18] px-4 py-3"><p className="font-['Playfair_Display'] text-sm italic leading-relaxed text-[#F0E8DB]">“A measured summary, grounded in the articles behind the signal.”</p><p className="mt-2 font-mono text-[8px] uppercase tracking-[.12em] text-[#BFB6A9]">Illustrative summary layout</p></div>;
  return <div className="flex flex-wrap items-center justify-between gap-3 border border-[#F4F0E8]/15 bg-[#201D18] px-4 py-3"><div><p className="font-['Playfair_Display'] text-sm font-bold">Research brief</p><p className="mt-1 font-mono text-[8px] uppercase tracking-[.12em] text-[#BFB6A9]">Selected coverage · editable output</p></div><div className="flex gap-2"><span className="border border-[#D4A574]/55 px-2 py-1 font-mono text-[8px] text-[#E0C29E]">PDF</span><span className="border border-[#F4F0E8]/20 px-2 py-1 font-mono text-[8px] text-[#D8D0C5]">CSV</span></div></div>;
};

// ── Landing Page ──
const LandingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const toggleTheme = () => setTheme(isDark ? 'light' : 'dark');
  const prefersReducedMotion = useReducedMotion();

  // Parallax
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, prefersReducedMotion ? 0 : -80]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.25], [1, prefersReducedMotion ? 1 : 0.6]);
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

  // Real stats from API
  const [realArticleCount, setRealArticleCount] = useState(null);
  const [realSourceCount, setRealSourceCount] = useState(null);
  useEffect(() => {
    fetch('https://mynewsa-api.onrender.com/api/history/public-stats').then(r => r.ok ? r.json() : Promise.reject()).then(data => { if (Number(data.totalArticles) > 0) setRealArticleCount(Number(data.totalArticles)); }).catch(() => {});
    fetch('https://mynewsa-api.onrender.com/api/v1/public/sources').then(r => r.ok ? r.json() : Promise.reject()).then(data => { const n=(data.sources||[]).filter(x=>x.name && x.name!=='Unknown' && Number(x.articleCount)>0).length; if(n>0)setRealSourceCount(n); }).catch(() => {});
  }, []);

  // Sticky mobile CTA
  const [showMobileCTA, setShowMobileCTA] = useState(false);
  const [mobileCTADismissed, setMobileCTADismissed] = useState(false);
  const heroRef = useRef(null);
  useEffect(() => {
    if (mobileCTADismissed) return;
    const handleScroll = () => {
      setShowMobileCTA(window.scrollY > window.innerHeight);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [mobileCTADismissed]);

  // Typing animation
  const typingWords = ['Politics', 'Economy', 'Markets', 'Rakyat', 'Tech'];
  const [typingIndex, setTypingIndex] = useState(0);
  const [typingText, setTypingText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentWord = typingWords[typingIndex];
    let timeout;
    if (!isDeleting && typingText === currentWord) {
      timeout = setTimeout(() => setIsDeleting(true), 2000);
    } else if (isDeleting && typingText === '') {
      setIsDeleting(false);
      setTypingIndex((prev) => (prev + 1) % typingWords.length);
    } else {
      timeout = setTimeout(() => {
        setTypingText(isDeleting ? currentWord.substring(0, typingText.length - 1) : currentWord.substring(0, typingText.length + 1));
      }, isDeleting ? 60 : 120);
    }
    return () => clearTimeout(timeout);
  }, [typingText, isDeleting, typingIndex]);

  const [activeFeature, setActiveFeature] = useState(0);
  const features = [
    { icon: BarChart3, title: 'Sentiment Analysis', desc: 'Classify news articles into positive, negative, and neutral sentiment using fine-tuned transformer models.' },
    { icon: Network, title: 'Entity Graph', desc: 'Extract and visualize relationships between public figures, organizations, and locations.' },
    { icon: TrendingUp, title: 'Trending Topics', desc: 'Track emerging narratives and trending topics across Malaysian news in real-time.' },
    { icon: ShieldCheck, title: 'Source Credibility', desc: 'Evaluate source reliability and detect bias patterns across multiple outlets.' },
    { icon: Brain, title: 'AI Insights', desc: 'Get AI-powered summaries, predictions, and actionable intelligence from news data.' },
    { icon: FileDown, title: 'Export Reports', desc: 'Generate PowerPoint presentations and CSV exports with one click.' },
  ];

  return (
    <div className="min-h-screen bg-paper dark:bg-paper-dark transition-colors overflow-x-hidden relative">
      {/* Global style enhancements */}
      <style>{`
        .noise-bg::before {
          content: '';
          position: absolute;
          inset: 0;
          opacity: 0.03;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
          pointer-events: none;
          z-index: 1;
        }
        .pinstripe-bg {
          background-image: repeating-linear-gradient(
            -45deg, transparent, transparent 10px,
            rgba(0,0,0,0.02) 10px, rgba(0,0,0,0.02) 11px
          );
        }
        .dark .pinstripe-bg {
          background-image: repeating-linear-gradient(
            -45deg, transparent, transparent 10px,
            rgba(255,255,255,0.015) 10px, rgba(255,255,255,0.015) 11px
          );
        }
        .features-editorial-bg {
          isolation: isolate;
          background-color: #f1eadc;
        }
        .features-editorial-bg::before {
          content: '';
          position: absolute;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          background-image: linear-gradient(rgba(249,246,239,0.56), rgba(249,246,239,0.56)), url('/images/features-paper-texture.jpg');
          background-size: cover, 420px 420px;
          background-position: center, center;
          opacity: 0.62;
        }
        .dark .features-editorial-bg {
          background-color: #11100e;
        }
        .dark .features-editorial-bg::before {
          background-image: linear-gradient(rgba(17,16,14,0.78), rgba(17,16,14,0.78)), url('/images/features-paper-texture.jpg');
          opacity: 0.32;
        }
        .stack-editorial-section, .audience-section, .faq-editorial-section { isolation:isolate; background-color:#F1EADC; }
        .stack-editorial-section::before, .audience-section::before, .faq-editorial-section::before { content:''; position:absolute; inset:0; z-index:-1; pointer-events:none; background-image:linear-gradient(rgba(249,246,239,.5),rgba(249,246,239,.5)),url('/images/features-paper-texture.jpg'); background-size:cover,420px 420px; background-position:center; opacity:.42; }
        .dark .stack-editorial-section, .dark .audience-section, .dark .faq-editorial-section { background-color:#11100E; }
        .dark .stack-editorial-section::before, .dark .audience-section::before, .dark .faq-editorial-section::before { background-image:linear-gradient(rgba(17,16,14,.82),rgba(17,16,14,.82)),url('/images/features-paper-texture.jpg'); opacity:.28; }
        .scroll-progress {
          position: fixed;
          top: 0;
          left: 0;
          height: 2px;
          background: linear-gradient(90deg, #0d9488, #06b6d4);
          z-index: 9999;
          transition: width 0.1s ease-out;
        }
        .section-number {
          font-family: 'JetBrains Mono', 'Fira Code', monospace;
          font-size: 9px;
          letter-spacing: 0.25em;
          text-transform: uppercase;
        }
        @keyframes editorial-enter { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
        .editorial-hero-enter { animation:editorial-enter .72s cubic-bezier(.16,1,.3,1) both; }
        .editorial-hero-enter-1 { animation-delay:.08s; }
        .editorial-hero-enter-2 { animation-delay:.18s; }
        .editorial-hero-enter-3 { animation-delay:.28s; }
        .editorial-interactive { transition:color .22s ease, background-color .22s ease, border-color .22s ease, transform .22s cubic-bezier(.16,1,.3,1); }
        .editorial-interactive:active { transform:translateY(1px); }
        .ticker-track { will-change:transform; }
        @media (prefers-reduced-motion: reduce) {
          html:focus-within { scroll-behavior:auto !important; }
          *, *::before, *::after { scroll-behavior:auto !important; animation-duration:.01ms !important; animation-iteration-count:1 !important; transition-duration:.01ms !important; }
          .ticker-track { animation:none !important; will-change:auto; }
        }
        /* Dark mode polish */
        .dark .dark\:bg-paper-dark {
          background-color: #0a0e1a !important;
        }
        .dark .text-accent {
          color: #2dd4bf !important;
        }
        .dark .bg-accent {
          background-color: #14b8a6 !important;
          box-shadow: 0 0 20px rgba(20, 184, 166, 0.3);
        }
        .dark .hover\:bg-accent:hover {
          background-color: #2dd4bf !important;
        }
      `}</style>
      {/* Scroll progress indicator */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[3px] bg-accent origin-left z-[60]"
        style={{ scaleX }}
      />

      <div className="relative z-10">
      <Navbar isDark={isDark} toggleTheme={toggleTheme} navigate={navigate} />

      {/* ─── HERO ─── */}
      <motion.header ref={heroRef} className="relative pt-32 pb-20 px-6 min-h-[90vh] flex items-center noise-bg overflow-hidden" style={{ y: heroY, opacity: heroOpacity }}>
        {/* Cinematic newsroom-desk video background */}
        <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <video
            className="absolute inset-0 h-full w-full object-cover object-center opacity-80 dark:opacity-90"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="/images/hero-editorial-bg.jpg"
          >
            <source src="/videos/newsroom-desk.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-paper/30 dark:bg-[#080807]/35" />
          <div className="absolute inset-0 bg-gradient-to-r from-paper/70 via-paper/40 to-paper/15 dark:from-[#080807]/75 dark:via-[#080807]/45 dark:to-[#080807]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-paper/60 via-transparent to-transparent dark:from-[#080807]/70 dark:via-transparent dark:to-transparent" />
        </div>
        <motion.div className="relative text-center w-full" initial="hidden" animate="visible" variants={staggerContainer}>
          {/* Masthead bar */}
          <motion.div variants={staggerItem} className="editorial-hero-enter editorial-hero-enter-1 flex items-center justify-center gap-4 mb-8">
            <span className="flex-1 max-w-[80px] h-px bg-ink/20 dark:bg-paper/20"/>
            <span className="text-[10px] uppercase tracking-[0.2em] text-ink-muted dark:text-ink-faint font-sans">Vol. I · No. 01 · Kuala Lumpur</span>
            <span className="flex-1 max-w-[80px] h-px bg-ink/20 dark:bg-paper/20"/>
          </motion.div>

          {/* Title */}
          <motion.h1 variants={staggerItem} className="editorial-hero-enter editorial-hero-enter-2 font-['Playfair_Display'] text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-black text-ink dark:text-paper leading-[0.95] mb-8 tracking-tighter">
            <span className="block">Malaysia's News</span>
            <span className="block mt-2">
              <span className="italic font-light">Sentiment,</span>{' '}
              <span className="not-italic text-accent">Decoded.</span>
            </span>
            <span className="block mt-6 text-xl sm:text-2xl md:text-3xl font-light italic text-ink-muted dark:text-ink-faint tracking-normal leading-relaxed">
              Real-time tracking of{' '}
              <span className="not-italic text-accent font-semibold bg-accent/10 px-2 py-0.5">
                {typingText}
              </span>
              <span className="animate-pulse text-accent ml-1 text-3xl sm:text-4xl font-light">|</span>
            </span>
          </motion.h1>

          {/* Accent gradient rule */}
          <motion.div variants={staggerItem} className="editorial-hero-enter editorial-hero-enter-3 max-w-sm mx-auto mb-10 flex flex-col items-center gap-2">
            <div className="w-4/5 h-[3px] bg-gradient-to-r from-transparent via-accent to-transparent" />
            <div className="w-2/3 h-px bg-ink/20 dark:bg-paper/20" />
            <div className="w-1.5 h-1.5 rotate-45 bg-accent" />
          </motion.div>

          {/* Subtitle */}
          <motion.p variants={staggerItem} className="text-lg sm:text-xl text-ink-muted dark:text-ink-faint max-w-2xl mx-auto mb-10 font-light italic tracking-wide">
            Real-time AI sentiment analysis tracking Malaysia's media landscape. From breaking news to trending narratives—understand public sentiment as it unfolds.
          </motion.p>

        </motion.div>
      </motion.header>

      {/* ─── STATS ─── */}
      <AnimatedSection className="py-10 px-6 relative" variants={staggerContainer}>
        <div className="absolute top-4 left-6 section-number text-ink-faint dark:text-ink-faint">02 / Metrics</div>
        <div className="max-w-4xl mx-auto">
          {/* Section label */}
          <div className="text-center mb-8">
            <p className="text-[10px] uppercase tracking-[0.2em] text-ink-muted dark:text-ink-faint font-sans mb-2">By the Numbers</p>
            <div className="max-w-xs mx-auto flex flex-col items-center gap-1">
              <div className="w-full h-px bg-ink/10 dark:bg-paper/10" />
            </div>
          </div>
          <div className="grid overflow-hidden border border-ink/20 dark:border-paper/20 lg:grid-cols-[1.15fr_.85fr]">
            <motion.div variants={staggerItem} className="relative flex min-h-[220px] flex-col justify-between overflow-hidden bg-[#171512] p-7 text-[#F4F0E8] sm:p-9">
              <span className="relative z-10 font-mono text-[9px] uppercase tracking-[0.2em] text-[#D4A574]">Archive / indexed stories</span>
              <div className="relative z-10 mt-8"><span className="font-['Playfair_Display'] text-6xl font-bold tracking-tight sm:text-7xl">{realArticleCount===null?'—':<AnimatedCounter target={realArticleCount} suffix="+"/>}</span><p className="mt-2 max-w-sm text-[10px] uppercase tracking-[0.17em] text-[#C8BFB1]">Articles indexed across the public news archive</p></div>
              <div className="pointer-events-none absolute -right-10 -top-12 h-60 w-60 rounded-full border border-[#D4A574]/15"/><div className="pointer-events-none absolute -right-1 -top-2 h-40 w-40 rounded-full border border-[#D4A574]/10"/>
            </motion.div>
            <div className="grid divide-y divide-ink/15 bg-[#FBF8F1] dark:divide-paper/15 dark:bg-[#171512]">
              {[{target:realSourceCount,label:'Source labels indexed',note:'Distinct labels in the public archive'}, {target:16,label:'State & territory areas',note:'13 states and 3 federal territories'}].map((m,i)=><motion.div key={m.label} variants={staggerItem} className="flex min-h-[110px] items-center justify-between gap-4 px-6 py-5 sm:px-8"><div><p className="font-mono text-[9px] uppercase tracking-[0.16em] text-accent">0{i+1} / Coverage</p><p className="mt-1 font-['Playfair_Display'] text-lg font-bold text-ink dark:text-paper">{m.label}</p><p className="mt-1 text-[10px] leading-relaxed text-ink-muted dark:text-ink-faint">{m.note}</p></div><span className="font-['Playfair_Display'] text-4xl font-bold text-ink dark:text-paper">{m.target===null?'—':<AnimatedCounter target={m.target}/>}</span></motion.div>)}
            </div>
          </div>

        </div>
      </AnimatedSection>

      {/* ─── NEWS TICKER ─── */}
      <NewsTicker />

      <NewsroomDeskAnchor />

      {/* ─── FEATURES ─── */}
      <AnimatedSection className="features-editorial-bg py-20 px-6 relative" id="features" variants={staggerContainer}>
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="absolute top-4 left-6 section-number text-ink-faint dark:text-ink-faint">03 / Features</div>
        <div className="max-w-6xl mx-auto">
          <motion.div variants={staggerItem} className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-end mb-10">
            <div>
              <p className="text-[10px] uppercase tracking-[0.24em] text-accent font-sans mb-3">The editorial toolkit</p>
              <h2 className="font-['Playfair_Display'] text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.04] text-ink dark:text-paper">
                Read the signal.<br /><span className="italic font-normal text-accent">Not just the headline.</span>
              </h2>
            </div>
            <p className="max-w-lg md:justify-self-end text-sm sm:text-base leading-relaxed text-ink-muted dark:text-ink-faint font-sans md:pb-1">
              Six connected tools to follow sentiment, map relationships, and understand how Malaysian news is moving.
            </p>
          </motion.div>

          <div className="grid border border-ink/15 dark:border-paper/15 lg:grid-cols-[300px_minmax(0,1fr)]">
            <nav aria-label="Feature previews" className="divide-y divide-ink/10 bg-[#FBF8F1] dark:divide-paper/10 dark:bg-[#171512]">
              {features.map((f,i)=><button key={f.title} type="button" onClick={()=>setActiveFeature(i)} aria-pressed={activeFeature===i} className={`group flex w-full items-center gap-4 px-5 py-4 text-left transition-colors ${activeFeature===i?'bg-[#EEE5D6] dark:bg-[#262119]':'hover:bg-[#F3EEE5] dark:hover:bg-[#201D18]'}`}>
                <span className="flex items-center gap-2"><i aria-hidden="true" className={`h-[7px] w-[7px] rotate-45 transition-colors ${activeFeature===i?'bg-[#B4483B] shadow-[2px_2px_0_0_rgba(180,72,59,0.22)]':'bg-transparent'}`}/><span className={`font-mono text-[10px] ${activeFeature===i?'text-accent':'text-ink-faint'}`}>{String(i+1).padStart(2,'0')}</span></span>
                <span className="min-w-0 flex-1"><span className={`block truncate font-['Playfair_Display'] text-base font-bold ${activeFeature===i?'text-ink dark:text-paper':'text-ink-muted dark:text-ink-faint'}`}>{f.title}</span><span className="mt-0.5 block font-mono text-[8px] uppercase tracking-[0.12em] text-ink-faint">{['Core analysis','Network view','News movement','Source review','Editorial context','Research output'][i]}</span></span>
                <ChevronRight className={`h-4 w-4 shrink-0 transition-transform ${activeFeature===i?'translate-x-0.5 text-accent':'text-ink-faint'}`}/>
              </button>)}
            </nav>
            <div className="relative min-h-[390px] overflow-hidden bg-[#171512] p-6 text-[#F4F0E8] sm:p-9 lg:min-h-[440px]">
              <div className="relative z-10 mb-2 flex items-center justify-between border-b border-[#F4F0E8]/20 pb-3 pr-1">
                <div className="flex items-center gap-1.5" aria-hidden="true"><i className="h-2 w-2 bg-[#B4483B]"/><i className="h-2 w-2 bg-[#D4A574]"/><i className="h-2 w-2 bg-[#79A9AE]"/></div>
                <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-[#C9BDAA]">Interface preview · illustrative</span>
                <span className="border border-[#D4A574]/50 px-1.5 py-0.5 font-mono text-[8px] text-[#E0C29E]">0{activeFeature+1}</span>
              </div>
              <AnimatePresence mode="wait"><motion.div key={activeFeature} initial={prefersReducedMotion?false:{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={prefersReducedMotion?undefined:{opacity:0,y:-6}} transition={{duration:0.25}} className="relative z-10 flex h-full min-h-[330px] flex-col justify-between pt-2">
                <div><p className="mb-3 font-mono text-[9px] uppercase tracking-[0.2em] text-[#D4A574]">{String(activeFeature+1).padStart(2,'0')} / {features[activeFeature].title}</p><h3 className="max-w-xl font-['Playfair_Display'] text-3xl font-bold sm:text-4xl">{features[activeFeature].title}</h3><p className="mt-3 max-w-xl text-sm leading-relaxed text-[#D0C9BD]">{features[activeFeature].desc}</p></div>
                <div className="relative mt-6 border border-[#D4A574]/35 bg-[#201D18] p-1.5 shadow-[4px_4px_0_0_rgba(212,165,116,0.18)]"><FeatureArtwork index={activeFeature}/></div>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {[
                    ['Source trail','Article origin and date'],['Analysis layer','Signals attached to source'],['Review path','Open source to verify context']
                  ].map((row,i)=><div key={row[0]} className="border-t border-[#F4F0E8]/25 pt-3"><span className="font-mono text-[8px] text-[#D4A574]">0{i+1}</span><p className="mt-1 text-xs font-semibold text-[#F4F0E8]">{row[0]}</p><p className="mt-1 text-[10px] leading-relaxed text-[#BFB6A9]">{row[1]}</p></div>)}
                </div>
              </motion.div></AnimatePresence>
              <div className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full border border-[#D4A574]/15"/><div className="pointer-events-none absolute -bottom-12 -right-8 h-48 w-48 rounded-full border border-[#D4A574]/10"/>
            </div>
          </div>
        </div>
      </AnimatedSection>

      {/* ─── HOW IT WORKS ─── */}
      <AnimatedSection className="process-section relative overflow-hidden border-t border-ink/10 dark:border-paper/10 py-20 px-6" variants={staggerContainer}>
        <div className="absolute top-5 left-6 section-number text-ink-faint dark:text-ink-faint">04 / Process</div>
        <div className="mx-auto max-w-6xl">
          <motion.div variants={staggerItem} className="mb-12 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <p className="mb-3 text-[10px] font-sans uppercase tracking-[0.24em] text-accent">The reading path</p>
              <h2 className="font-['Playfair_Display'] text-4xl sm:text-5xl font-bold leading-[1.05] tracking-tight text-ink dark:text-paper">From headline<br className="hidden sm:block" /> <span className="italic font-normal text-accent">to context.</span></h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-ink-muted dark:text-ink-faint md:pb-1">Follow a story through collection, sentiment analysis, and a clear view of what is changing.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 border-y border-ink/15 dark:border-paper/15">
            {[
              { num: '01', title: 'Search', desc: 'Choose a topic or keyword. The desk gathers recent coverage from Malaysian news sources.', icon: Search, tag: 'COLLECT' },
              { num: '02', title: 'Analyze', desc: 'Sentiment models classify each article and identify people, organizations, and places.', icon: Zap, tag: 'INTERPRET' },
              { num: '03', title: 'Insights', desc: 'Compare shifts over time with topic trends, entity links, and state-level coverage.', icon: LineChart, tag: 'UNDERSTAND' },
            ].map((step,i)=>(
              <motion.article key={step.num} variants={staggerItem}
                className={`process-step relative px-6 py-7 sm:px-8 sm:py-9 ${i<2?'border-b md:border-b-0 md:border-r':''} border-ink/15 dark:border-paper/15`}>
                <div className="mb-9 flex items-center justify-between">
                  <span className="font-['Playfair_Display'] text-5xl leading-none text-ink/15 dark:text-paper/15">{step.num}</span>
                  <step.icon className="h-5 w-5 text-accent" strokeWidth={1.5}/>
                </div>
                <p className="mb-2 font-mono text-[9px] tracking-[0.22em] text-accent">{step.tag}</p>
                <h3 className="mb-2 font-['Playfair_Display'] text-2xl font-bold text-ink dark:text-paper">{step.title}</h3>
                <p className="max-w-sm text-sm leading-relaxed text-ink-muted dark:text-ink-faint">{step.desc}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* ─── ARTICLE CASE STUDY ─── */}
      <ArticleCaseStudy />

      {/* ─── MALAYSIA MAP ─── */}
      <LandingHeatmap />

      <div className="relative overflow-hidden border-y border-[#5A2821] bg-[#822F27] px-6 py-5 text-[#F8F1E7]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#F1C5A5]">From geography to method</p>
          <p className="font-['Playfair_Display'] text-lg sm:text-xl">Where the story moves <span className="px-2 text-[#E0A16F]">→</span> how we read it.</p>
          <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-[#F0D9C9]">06 / 07</span>
        </div>
      </div>

      {/* ─── TECHNOLOGY STACK ─── */}
      <TechStackBar />

      {/* ─── USE CASES ─── */}
      <AnimatedSection className="audience-section relative overflow-hidden border-t border-ink/10 dark:border-paper/10 py-20 px-6" variants={staggerContainer}>
        <div className="absolute top-5 left-6 section-number text-ink-faint dark:text-ink-faint">08 / The readers</div>
        <div className="mx-auto max-w-6xl">
          <motion.div variants={staggerItem} className="mb-11 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
            <div><p className="mb-3 text-[10px] font-sans uppercase tracking-[0.24em] text-accent">Who uses the signal</p>
              <h2 className="font-['Playfair_Display'] text-4xl sm:text-5xl font-bold leading-[1.05] text-ink dark:text-paper">Different desks.<br/><span className="italic font-normal text-accent">One shared picture.</span></h2></div>
            <p className="max-w-md text-sm leading-relaxed text-ink-muted dark:text-ink-faint md:pb-1">From campus research to newsroom decisions, make Malaysian media narratives easier to follow.</p>
          </motion.div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: GraduationCap, title: 'Researchers', kicker:'01 / Evidence', desc: 'Follow sentiment shifts and source coverage for academic studies on Malaysian politics, the economy, and society.' },
              { icon: Newspaper, title: 'Journalists', kicker:'02 / Coverage', desc: 'Compare how outlets report the same story and surface differences in framing and source reliability.' },
              { icon: BarChart3, title: 'Analysts', kicker:'03 / Signals', desc: 'Track public narratives around markets, brands, and events across Malaysian media.' },
              { icon: Building2, title: 'Policy makers', kicker:'04 / Public view', desc: 'See how policy announcements are covered and how public-facing narratives shift over time.' },
              { icon: Target, title: 'PR & communications', kicker:'05 / Reputation', desc: 'Monitor brand coverage, follow emerging issues, and review campaign narratives across news sources.' },
              { icon: BookOpen, title: 'Students', kicker:'06 / Learning', desc: 'Explore real Malaysian news data while learning sentiment analysis, NLP, and media research.' },
            ].map((item,i)=>(
              <motion.article key={item.title} variants={staggerItem} className="group relative min-h-[205px] border border-ink/10 bg-[#FBF8F1]/92 p-6 transition-colors hover:border-accent/50 dark:border-paper/15 dark:bg-[#171512]/90 dark:hover:border-accent/45">
                <div className="mb-7 flex items-center justify-between"><span className="font-mono text-[9px] uppercase tracking-[0.18em] text-accent">{item.kicker}</span><item.icon className="h-5 w-5 text-ink-muted transition-colors group-hover:text-accent dark:text-ink-faint" strokeWidth={1.5}/></div>
                <h3 className="mb-2 font-['Playfair_Display'] text-xl font-bold text-ink dark:text-paper">{item.title}</h3>
                <p className="text-sm leading-relaxed text-ink-muted dark:text-ink-faint">{item.desc}</p>
                <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-accent transition-all duration-300 group-hover:w-full" />
              </motion.article>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* ─── FAQ ─── */}
      <AnimatedSection className="faq-editorial-section relative overflow-hidden border-t border-ink/10 dark:border-paper/10 py-20 px-6" variants={staggerContainer}>
        <div className="absolute top-5 left-6 section-number text-ink-faint dark:text-ink-faint">09 / The briefing</div>
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[.72fr_1.28fr]">
          <motion.div variants={staggerItem} className="lg:sticky lg:top-28 lg:self-start">
            <p className="mb-3 text-[10px] font-sans uppercase tracking-[0.24em] text-accent">A quick briefing</p>
            <h2 className="font-['Playfair_Display'] text-4xl sm:text-5xl font-bold leading-[1.05] text-ink dark:text-paper">Questions,<br/><span className="italic font-normal text-accent">answered.</span></h2>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-ink-muted dark:text-ink-faint">A few useful details about sources, model coverage, and using the dashboard.</p>
            <Link to="/contact" className="mt-7 inline-flex items-center gap-2 border-b border-accent pb-1 text-xs font-semibold uppercase tracking-[0.15em] text-ink transition-colors hover:text-accent dark:text-paper">Ask another question <ArrowRight className="h-3.5 w-3.5"/></Link>
          </motion.div>
          <motion.div variants={staggerItem} className="divide-y divide-ink/15 border-y border-ink/15 dark:divide-paper/15 dark:border-paper/15">
            {[
              { q: 'Which Malaysian news sources are covered?', a: 'The dashboard brings together Malaysian outlets including The Star, NST, Malaysiakini, Bernama, Free Malaysia Today, and other available feeds. Coverage can change as sources update their feeds.' },
              { q: 'How accurate is the sentiment analysis?', a: 'The system uses NLP models tuned for Malaysian news text. Sentiment is an analytical signal, not a guarantee; review the original article and context before drawing conclusions.' },
              { q: 'Can I use the dashboard for free?', a: 'Yes. Core dashboard features are available as part of this UMPSA university research project.' },
              { q: 'Can I export my results?', a: 'Yes. Export selected analysis as PowerPoint slides or CSV for reports and further review.' },
              { q: 'Does it analyze Bahasa Malaysia?', a: 'Current sentiment analysis is optimized primarily for English-language Malaysian news. Bahasa Malaysia coverage is limited and may not be classified as reliably.' },
            ].map((faq,i)=><FAQItem key={faq.q} question={faq.q} answer={faq.a} index={i}/>)}
          </motion.div>
        </div>
      </AnimatedSection>

      {/* ─── CTA ─── */}
      <AnimatedSection className="relative overflow-hidden border-t border-ink/15 bg-[#E9E1D4] px-6 py-14 dark:border-paper/15 dark:bg-[#11100E] sm:py-20" variants={fadeInUp}>
        <div className="absolute top-5 left-6 font-mono text-[9px] uppercase tracking-[0.2em] text-accent">10 / The next edition</div>
        <div className="mx-auto grid max-w-6xl border border-ink/20 dark:border-paper/20 lg:grid-cols-[1.1fr_.9fr]">
          <div className="flex flex-col items-start justify-center p-7 sm:p-12 lg:p-14">
            <p className="mb-4 font-mono text-[9px] uppercase tracking-[0.2em] text-accent">A clearer view of Malaysian news</p>
            <h2 className="max-w-xl font-['Playfair_Display'] text-4xl font-bold leading-[1.05] text-ink dark:text-paper sm:text-5xl">Start with the story.<br/><span className="italic font-normal text-accent">Follow the signal.</span></h2>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-ink-muted dark:text-ink-faint">Explore indexed coverage, compare the story’s sentiment, and return to the original source when context matters.</p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button onClick={()=>navigate('/register')} className="editorial-interactive inline-flex items-center gap-2 bg-ink px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-paper transition-colors hover:bg-accent dark:bg-paper dark:text-ink dark:hover:bg-accent dark:hover:text-paper">Create an account <ArrowRight className="h-4 w-4"/></button>
              <Link to="/features" className="border-b border-accent pb-1 text-xs font-semibold uppercase tracking-[0.13em] text-ink transition-colors hover:text-accent dark:text-paper">Explore the tools</Link>
            </div>
          </div>
          <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden border-t border-ink/20 bg-[#171512] p-7 text-[#F4F0E8] dark:border-paper/20 sm:p-10 lg:border-l lg:border-t-0">
            <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full border border-[#D4A574]/20"/><div className="absolute -right-7 -top-11 h-56 w-56 rounded-full border border-[#D4A574]/15"/>
            <p className="relative z-10 font-mono text-[9px] uppercase tracking-[0.2em] text-[#D4A574]">The reading path</p>
            <div className="relative z-10 space-y-0">
              {[['01','Collect','Coverage from Malaysian news feeds'],['02','Interpret','Sentiment and entities in context'],['03','Review','Return to the original article']].map(([n,title,desc],i)=><div key={n} className="grid grid-cols-[38px_1fr] gap-3 border-t border-[#F4F0E8]/20 py-4"><span className="font-mono text-[9px] text-[#D4A574]">{n}</span><div><p className="font-['Playfair_Display'] text-xl font-bold">{title}</p><p className="mt-1 text-[11px] text-[#C8BFB1]">{desc}</p></div></div>)}
            </div>
            <p className="relative z-10 border-t border-[#F4F0E8]/20 pt-3 font-mono text-[8px] uppercase tracking-[0.12em] text-[#BDB3A5]">An analytical signal—not a replacement for source reporting.</p>
          </div>
        </div>
      </AnimatedSection>

      <Footer />
      </div>{/* end relative z-10 */}

      {/* Sticky mobile CTA */}
      <AnimatePresence>
        {showMobileCTA && !mobileCTADismissed && (
          <motion.div
            className="fixed bottom-6 left-4 right-4 z-50 md:hidden"
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-2 px-4 py-3 bg-ink dark:bg-paper">
              <button
                onClick={() => navigate('/register')}
                className="flex-1 text-sm font-semibold text-paper dark:text-ink text-center"
              >
                Get Started Free <ArrowRight className="inline w-4 h-4 ml-1" />
              </button>
              <button
                onClick={() => setMobileCTADismissed(true)}
                className="p-1.5 hover:bg-paper/20 dark:hover:bg-ink/20 transition-colors"
                aria-label="Dismiss"
              >
                <X className="w-4 h-4 text-paper/80 dark:text-ink/80" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LandingPage;
