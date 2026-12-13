import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, ChevronDown, Aperture } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from './components/Navbar';
import HeroVideo from './components/HeroVideo';
import CameraIntro from './components/camera-intro/CameraIntro';
import { cameraIntroConfig } from './config/cameraIntro';
import AboutVideo from './components/AboutVideo';
import ContactIcon from './components/ContactIcon';
import ProjectCard from './components/ProjectCard';
import { profile } from './data/profile';
import { projects } from './data/projects';
import { assetUrl, contactLinks } from './utils/media';
gsap.registerPlugin(ScrollTrigger);
export default function App() {
  const root = useRef<HTMLDivElement>(null);
  const links = contactLinks(profile.contact);
  const [visibleProjects, setVisibleProjects] = useState(6);
  useEffect(() => {
    // React mounts after the browser's first fragment lookup. Resolve shared
    // sections again after fonts settle, without animating through the page.
    let cancelled = false;
    const align = () => {
      if (!cancelled && location.hash && location.hash !== '#home') {
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
      }
    };
    const frame = requestAnimationFrame(align);
    void document.fonts.ready.then(align);
    return () => { cancelled = true; cancelAnimationFrame(frame); };
  }, []);
  const showMore = () => {
    const firstNewProject = visibleProjects;
    setVisibleProjects(count => count + 6);
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      root.current?.querySelectorAll<HTMLAnchorElement>('.project-card')[firstNewProject]?.focus({ preventScroll: true });
    });
  };
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.hero-copy > *', { y: 35, opacity: 0, stagger: .13, duration: 1.1, ease: 'power3.out', clearProps: 'all' });
      gsap.utils.toArray<HTMLElement>('.reveal').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 94%', once: true, onEnter: () => { gsap.from(el, { y: 25, opacity: 0, duration: .85, clearProps: 'all' }); } }));
      gsap.to('.about-art', { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
    }, root);
    return () => mm.revert();
  }, []);
  return <div ref={root}><a href="#main" className="skip-link">Skip to content</a><Navbar/><main id="main">
    <CameraIntro><section id="home" className="hero"><HeroVideo/><div className="hero-foreground"><div className="hero-topline"><span>THE ART OF SEEING.</span><span>LIGHT. MOVEMENT. EMOTION.</span></div><div className="hero-copy"><p className="eyebrow"><span className="small-rule"/> CINEMATOGRAPHER & DIRECTOR</p><h1 tabIndex={-1}>SARABJEET<br/><span>SINGH</span><span className="hero-period">.</span></h1><p className="hero-tagline">{profile.tagline}</p><a href="#work" className="primary-link">EXPLORE MY WORK <ArrowUpRight size={18}/></a></div><div className="hero-bottom"><a href="#introduction" className="scroll-cue"><span className="scroll-line"/> SCROLL TO DISCOVER <ChevronDown size={14}/></a><span className="hero-note">A DIFFERENT WAY TO SEE THE WORLD</span><span className="frame-corner"/></div></div></section></CameraIntro>
    <section id="introduction" className="introduction section-pad"><p className="eyebrow reveal">A PERSPECTIVE. A FEELING. A STORY.</p><h2 className="reveal">EVERY FRAME<br/>TELLS A <em>story.</em></h2><div className="intro-bottom reveal"><span className="small-rule"/><p>Exploring the art of visual storytelling through light, composition, movement and emotion.</p></div></section>
    <section id="about" className="about section-pad"><div className="section-top reveal"><span className="eyebrow">THE PERSON. THE PERSPECTIVE.</span><span className="section-index">01 / ABOUT</span></div><div className="about-grid"><div className={`about-art reveal${profile.aboutVideo ? " about-film" : ""}`}>{profile.aboutVideo ? <AboutVideo/> : profile.profileImage ? <img src={assetUrl(profile.profileImage)} alt="Sarabjeet Singh" loading="lazy"/> : <><div className="lens-rings"><Aperture strokeWidth={.45}/></div><span className="art-caption">LIGHT IS THE BEGINNING OF EVERY STORY.</span><span className="art-monogram">SS.</span></>}</div><div className="about-copy reveal"><h2>BEHIND<br/>THE <em>lens.</em></h2><h3>{profile.name}</h3><p className="designation">{profile.designation}</p><p>{profile.biography}</p><div className="signature">Sarabjeet Singh</div></div></div></section>
    <section id="work" className="work section-pad"><div className="work-heading reveal"><h2>WORK</h2></div><div id="work-projects" className="project-grid">{projects.slice(0, visibleProjects).map(project => <ProjectCard key={project.id} project={project} total={projects.length}/>)}</div>{visibleProjects < projects.length && <div className="work-more"><button className="primary-link" aria-controls="work-projects" onClick={showMore}>SHOW MORE <ChevronDown size={16} aria-hidden="true"/></button></div>}</section>
    <section id="contact" className="contact section-pad"><div className="section-top reveal"><span className="eyebrow">EVERY GREAT FILM STARTS WITH A CONVERSATION.</span><span className="section-index">03 / CONTACT</span></div><div className="reveal"><p className="contact-prelude">Have a story to tell? Let's bring it to life.</p><h2>LET'S CREATE<br/>SOMETHING <em>cinematic.</em></h2><div className="contact-links">{links.map(link => <a key={link.label} href={link.href} aria-label={link.label} title={link.label} {...(link.href.startsWith('https:') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}><ContactIcon label={link.label}/></a>)}</div>{profile.contact.location && <p className="location">{profile.contact.location}</p>}</div></section>
  </main><footer><div><a href="#home" className="footer-name">SARABJEET SINGH<span>.</span></a><p>{profile.designation}</p></div><span className="copyright">© {new Date().getFullYear()} Sarabjeet Singh</span><div className="footer-socials">{links.filter(link => ['Instagram', 'YouTube', 'Vimeo'].includes(link.label)).map(link => <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>)}</div>{cameraIntroConfig.showReplayButton && <button className="camera-replay" onClick={() => window.dispatchEvent(new Event("camera-intro:replay"))}>REPLAY INTRO</button>}<a href="#home" className="back-top" aria-label="Back to top"><ArrowUp size={20}/></a></footer></div>;
}
