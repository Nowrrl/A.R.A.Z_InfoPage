import { ClientOnly } from "@tanstack/react-router";
import { ArrowDown, Crosshair, Database, Instagram, Layers3, Linkedin, Mail, Maximize2, Orbit, Phone, ScanLine, Satellite, Waves } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState, type MutableRefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import afterImage from "@/assets/araz-buildings-after.jpg";
import arazLogo from "@/assets/araz-logo.png";
import beforeImage from "@/assets/araz-buildings-before.jpg";
import orbitalSunset from "@/assets/araz-orbital-sunset.jpg";
import { Button } from "@/components/ui/button";

const EarthScene = lazy(() => import("./EarthScene"));

const contacts = [
  { label: "+994 70 506 62 49", href: "tel:+994705066249", icon: Phone },
  { label: "arazgeoai@gmail.com", href: "mailto:arazgeoai@gmail.com", icon: Mail },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/a-r-a-z/", icon: Linkedin, external: true },
  { label: "Instagram", href: "https://www.instagram.com/araz_geoai/", icon: Instagram, external: true },
];

function BrandLogo() {
  return <img className="brand-logo" src={arazLogo} alt="A.R.A.Z." width={513} height={140} />;
}

const steps = [
  { number: "01", title: "Choose dates", copy: "Select before and after dates for the territory being monitored.", icon: Satellite },
  { number: "02", title: "Draw AOI", copy: "Define the exact area of interest directly on the satellite map.", icon: Crosshair },
  { number: "03", title: "Analyze", copy: "Sentinel-2 scenes are sharpened and compared by the AI pipeline.", icon: ScanLine },
  { number: "04", title: "Map results", copy: "New, demolished, and unchanged buildings return as geographic evidence.", icon: Layers3 },
];

const areas: Record<string, { coordinates: string; source: string; analysis: string }> = {
  Baku: { coordinates: "40.3833° N, 49.8500° E", source: "Sentinel-2 L2A", analysis: "Building change" },
  Ganja: { coordinates: "40.6879° N, 46.3723° E", source: "Sentinel-2 L2A", analysis: "Building change" },
  Nakhchivan: { coordinates: "39.2089° N, 45.4122° E", source: "Sentinel-2 L2A", analysis: "Building change" },
};

const techStages = [
  { id: "imagery", title: "Acquire", copy: "Satellite Imagery", detail: "Least-cloudy scene selection", icon: Satellite },
  { id: "enhance", title: "Enhance", copy: "Better Visual", detail: "10 m → ≈1 m", icon: Database },
  { id: "detect", title: "Detect", copy: "GPU Powered Model", detail: "Building-level change", icon: ScanLine },
  { id: "deliver", title: "Deliver", copy: "Final Result", detail: "Mapped polygons & statistics", icon: Waves },
];

function EarthStage({ interactive = false, onSelect, selectedArea, scrollProgress }: { interactive?: boolean; onSelect?: ((label: string) => void) | undefined; selectedArea?: string | undefined; scrollProgress?: MutableRefObject<number> | undefined }) {
  return (
    <ClientOnly fallback={<div className="earth-fallback" aria-hidden="true" />}>
      <Suspense fallback={<div className="earth-fallback" aria-hidden="true" />}>
        <EarthScene interactive={interactive} onSelect={onSelect} selectedArea={selectedArea} scrollProgress={scrollProgress} />
      </Suspense>
    </ClientOnly>
  );
}

function SectionLabel({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <div className="section-label">
      <span>{index}</span><span className="section-label-line" /><span>{children}</span>
    </div>
  );
}

function Comparison() {
  const [position, setPosition] = useState(52);
  const [lens, setLens] = useState({ x: 50, y: 50, visible: false });
  return (
    <div className="comparison-shell">
      <div
        className="comparison-frame"
        aria-label="Satellite imagery before and after comparison"
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          setLens({ x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100, visible: true });
        }}
        onPointerLeave={() => setLens((current) => ({ ...current, visible: false }))}
        style={{ "--lens-x": `${lens.x}%`, "--lens-y": `${lens.y}%` } as React.CSSProperties}
      >
        <img src={beforeImage} alt="Satellite view of Baku buildings before detected construction" width={1536} height={1024} loading="lazy" />
        <div className="comparison-after" style={{ clipPath: `inset(0 0 0 ${position}%)` }}>
          <img src={afterImage} alt="Satellite view of the same Baku buildings after detected construction" width={1536} height={1024} loading="lazy" />
        </div>
        <div className="comparison-divider" style={{ left: `${position}%` }} aria-hidden="true"><span /></div>
        <div className={`comparison-lens ${lens.visible ? "is-visible" : ""}`} aria-hidden="true"><Maximize2 /></div>
        <div className="comparison-scan" aria-hidden="true" />
        <div className="comparison-coordinates" aria-hidden="true">{(39.84 + lens.y * 0.011).toFixed(4)}° N&nbsp;&nbsp;{(48.92 + lens.x * 0.012).toFixed(4)}° E</div>
        <div className="comparison-tag comparison-tag-left">Before · Reference</div>
        <div className="comparison-tag comparison-tag-right">After · Comparison</div>
        <input
          className="comparison-range"
          type="range"
          min="0"
          max="100"
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          aria-label="Reveal before and after imagery"
        />
      </div>
      <div className="comparison-data">
        <div><span>AOI</span><strong>Baku urban district</strong></div>
        <div><span>Change class</span><strong>New construction</strong></div>
        <div><span>Preview</span><strong>Building footprints</strong></div>
      </div>
    </div>
  );
}

export function ArazWebsite() {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollProgress = useRef(0);
  const [selectedArea, setSelectedArea] = useState("Baku");
  const [activeTech, setActiveTech] = useState(2);
  const observation = areas[selectedArea] ?? { coordinates: "40.3833° N, 49.8500° E", source: "Sentinel-2 L2A", analysis: "Building change" };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = gsap.context(() => {
      gsap.to(scrollProgress, {
        current: 1,
        ease: "none",
        scrollTrigger: { trigger: ".orbital-journey", start: "top top", end: "bottom bottom", scrub: 0.65 },
      });
      gsap.utils.toArray<HTMLElement>(".journey-chapter").forEach((chapter) => {
        const copy = chapter.querySelector(".chapter-copy");
        if (!copy) return;
        gsap.fromTo(copy, { opacity: 0.18, y: 70 }, {
          opacity: 1,
          y: 0,
          ease: "none",
          scrollTrigger: { trigger: chapter, start: "top 72%", end: "center 52%", scrub: 0.6 },
        });
        gsap.fromTo(copy, { opacity: 1, y: 0 }, {
          opacity: 0.12,
          y: -54,
          ease: "none",
          scrollTrigger: { trigger: chapter, start: "center 35%", end: "bottom 18%", scrub: 0.6 },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
        gsap.fromTo(element, { opacity: 0, y: 42 }, { opacity: 1, y: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: element, start: "top 84%", once: true } });
      });
      gsap.to(".architecture-flow", { backgroundPositionX: "-80px", duration: 1.5, ease: "none", repeat: -1 });
    }, rootRef);
    return () => context.revert();
  }, []);

  const scrollToMission = () => document.querySelector("#mission")?.scrollIntoView({ behavior: "smooth" });

  return (
    <div ref={rootRef} className="site-shell" id="top">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="A.R.A.Z. home"><BrandLogo /></a>
        <div className="header-status"><span className="status-dot" /> Advanced Remote Analytic Zone</div>
      </header>

      <main>
        <section className="orbital-journey" aria-label="A.R.A.Z. orbital mission">
          <div className="journey-stage" aria-hidden="true">
            <EarthStage scrollProgress={scrollProgress} />
            <div className="journey-grid" />
            <div className="journey-vignette" />
            <div className="journey-progress"><span>ORBITAL DESCENT</span><i /></div>
            <div className="journey-telemetry"><span>40.4093° N</span><span>49.8671° E</span><span>ALT 705 KM</span></div>
          </div>

          <section className="journey-chapter hero" aria-labelledby="hero-title">
            <div className="chapter-copy hero-copy">
              <p className="eyebrow"><Orbit /> Advanced Remote Analytic Zone</p>
              <h1 id="hero-title">Observe Earth.<br /><em>Detect Change.</em></h1>
              <p className="hero-description">A.R.A.Z. is an Earth-observation platform that uses satellite imagery and AI to reveal construction and demolition across Azerbaijan.</p>
              <Button variant="signal" size="lg" onClick={scrollToMission}>Explore mission <ArrowDown /></Button>
            </div>
            <div className="hero-scroll" aria-hidden="true"><span>Scroll to descend</span><i /></div>
          </section>

          <section className="journey-chapter mission" id="mission">
            <div className="chapter-copy chapter-copy-right">
              <SectionLabel index="01">Our mission</SectionLabel>
              <h2>Every building leaves<br /><span>a signal from orbit.</span></h2>
              <p>Designed for government and municipal monitoring, A.R.A.Z. turns raw satellite data into a clear answer: what was built or removed here, and when?</p>
              <div className="chapter-stat"><span>Super-resolved</span><strong>≈1 m</strong><small>from 10 m Sentinel-2 imagery</small></div>
            </div>
          </section>

          <section className="journey-chapter workflow" id="workflow">
            <div className="chapter-copy">
              <SectionLabel index="02">How it works</SectionLabel>
              <h2>Two dates.<br />One clear answer.</h2>
              <p>Draw an area, run the analysis, and receive mapped building changes with supporting statistics.</p>
              <div className="chapter-steps">
                {steps.map(({ number, title, icon: Icon }) => <div key={number}><span>{number}</span><Icon aria-hidden="true" /><strong>{title}</strong></div>)}
              </div>
            </div>
          </section>

          <section className="journey-chapter focus-chapter">
            <div className="chapter-copy chapter-copy-right">
              <SectionLabel index="03">Target acquired</SectionLabel>
              <h2>Azerbaijan.<br /><span>Observed over time.</span></h2>
              <p>The system selects low-cloud Sentinel-2 scenes near each date, sharpens both images, and isolates building-level change.</p>
              <div className="target-lock"><Crosshair aria-hidden="true" /><span>AOI 40.4093° N / 49.8671° E</span><b>LOCKED</b></div>
            </div>
          </section>
        </section>

        <section className="earth-section" id="earth">
          <div className="earth-scene"><EarthStage interactive onSelect={setSelectedArea} selectedArea={selectedArea} /></div>
          <div className="earth-overlay section-inner">
            <div data-reveal><SectionLabel index="04">Interactive Earth</SectionLabel></div>
            <div className="earth-copy" data-reveal><h2>A living record<br />of Azerbaijan.</h2><p>Rotate the globe and select a geographic reference point within the project’s national monitoring scope.</p></div>
            <div key={selectedArea} className="observation-panel observation-panel-active" aria-live="polite">
              <span className="panel-kicker"><span className="status-dot" /> Reference location</span>
              <strong>{selectedArea}</strong>
              <div><span>Coordinates</span><b>{observation.coordinates}</b></div>
              <div><span>Imagery source</span><b>{observation.source}</b></div>
              <div><span>Analysis scope</span><b>{observation.analysis}</b></div>
              <small>Reference marker · not live telemetry</small>
            </div>
            <p className="earth-hint"><Orbit /> Drag to rotate</p>
          </div>
        </section>

        <section className="change section-pad" id="change">
          <div className="section-inner">
            <div data-reveal><SectionLabel index="05">Change detection</SectionLabel></div>
            <div className="section-heading change-heading" data-reveal><h2>Built. Removed.<br />Revealed.</h2><p>Explore a representative preview of the developing before-and-after results view. The working AI pipeline returns change polygons and building statistics to the map.</p></div>
            <div data-reveal><Comparison /></div>
          </div>
        </section>

        <section className="technology section-pad" id="technology">
          <div className="section-inner">
            <div data-reveal><SectionLabel index="06">Technology</SectionLabel></div>
            <div className="section-heading" data-reveal><h2>From Sentinel-2<br />to mapped evidence.</h2><p>A deployed pipeline connects the Azerbaijani map interface to spatial services and dedicated GPU analysis.</p></div>
            <div className="architecture" data-reveal>
              {techStages.map(({ id, title, copy, detail, icon: Icon }, index) => (
                <div className="architecture-segment" key={id}>
                  {index > 0 && <i className={`architecture-flow ${index <= activeTech ? "is-active" : ""}`} />}
                  <Button
                    variant="signalOutline"
                    className={`architecture-node ${index === activeTech ? "architecture-node-active" : ""}`}
                    onPointerEnter={() => setActiveTech(index)}
                    onFocus={() => setActiveTech(index)}
                    onClick={() => setActiveTech(index)}
                    aria-pressed={index === activeTech}
                  >
                    <Icon /><span>{title}</span><small>{copy}</small><b>{detail}</b>
                  </Button>
                </div>
              ))}
            </div>
            <div className="tech-specs" data-reveal><span>OpenLayers</span><span>Spring Boot</span><span>PostGIS</span><span>GeoServer</span><span>Deliver</span></div>
          </div>
        </section>

        <section className="final-cta">
          <img className="sunset-image" src={orbitalSunset} alt="Sunset illuminating Earth's curved horizon from space" width={1920} height={1088} loading="lazy" />
          <div className="sunset-shade" aria-hidden="true" />
          <div className="cta-content" data-reveal>
            <SectionLabel index="07">Begin observing</SectionLabel>
            <h2>See what changed.<br /><span>Know where and when.</span></h2>
            <ul className="contact-links">
              {contacts.map(({ label, href, icon: Icon, external }) => (
                <li key={href}>
                  <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}><Icon aria-hidden="true" />{label}</a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer><a className="brand" href="#top" aria-label="A.R.A.Z. home"><BrandLogo /></a><p>Advanced Remote Analytic Zone</p><span>© 2026 A.R.A.Z.</span></footer>
    </div>
  );
}