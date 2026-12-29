import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useSession } from "../auth";
import SignupDialog from "../components/SignupDialog";
import Account from "./Account";
import Demo from "./Demo";
import { Developers, Features, Integrations, Workflow } from "./Sections";
import { docs, ease, github, Logo } from "./ui";
import "./home.css";

type SignupProps = { signup: () => void };

const links = [
  ["Product", "#product"],
  ["How it works", "#how-it-works"],
  ["Developers", "#developers"],
  ["Integrations", "#integrations"],
  ["Docs", docs],
] as const;

function Brand() {
  return (
    <a className="cx-brand" href="#top" aria-label="Contexa home">
      <img src="/contexa.svg" width="18" height="18" alt="" />
      Contexa
    </a>
  );
}

function Nav({ signup }: SignupProps) {
  const { session, signOut } = useSession();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        document.getElementById("cx-menu")?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth > 860) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <header
      className="cx-header"
      data-scrolled={scrolled || open}
      data-open={open}
    >
      <div className="cx-wrap cx-header-inner">
        <Brand />
        <nav className="cx-nav" id="cx-nav" aria-label="Main">
          {links.map(([name, href]) => (
            <a key={name} href={href} onClick={() => setOpen(false)}>
              {name}
            </a>
          ))}
          <a
            href={github}
            target="_blank"
            rel="noreferrer"
            onClick={() => setOpen(false)}
          >
            GitHub <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </nav>
        <div className="cx-header-actions">
          <a className="cx-link-quiet" href={`${docs}#quickstart`}>
            Quickstart
          </a>
          <Account session={session} signOut={signOut} />
          <button
            className="cx-btn cx-btn-primary cx-btn-sm"
            onClick={() => {
              setOpen(false);
              signup();
            }}
          >
            Get early access
          </button>
          <button
            id="cx-menu"
            className="cx-menu"
            aria-controls="cx-nav"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 16, filter: "blur(4px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.7, ease, delay },
});

function Hero({ signup }: SignupProps) {
  return (
    <section className="cx-hero" aria-labelledby="cx-headline">
      <div className="cx-hero-light" aria-hidden="true" />
      <div className="cx-wrap cx-hero-copy">
        <motion.a {...rise(0)} className="cx-tag" href={`${docs}#introduction`}>
          <span className="cx-tag-dot" aria-hidden="true" />
          Now in early access
        </motion.a>
        <motion.h1 id="cx-headline" {...rise(0.08)}>
          Give AI the context
          <br />
          behind your code.
        </motion.h1>
        <motion.p className="cx-lede" {...rise(0.16)}>
          Contexa connects your GitHub history to AI assistants over MCP, so
          they can explain the pull requests, issues and decisions behind any
          file.
        </motion.p>
        <motion.div className="cx-hero-actions" {...rise(0.24)}>
          <button className="cx-btn cx-btn-primary" onClick={signup}>
            Get early access
          </button>
          <a className="cx-btn cx-btn-ghost" href={docs}>
            View documentation
          </a>
        </motion.div>
      </div>
      <motion.div
        className="cx-wrap cx-hero-demo"
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease, delay: 0.38 }}
      >
        <Demo />
      </motion.div>
    </section>
  );
}

function Closing({ signup }: SignupProps) {
  return (
    <section className="cx-closing" aria-labelledby="closing-title">
      <div className="cx-closing-light" aria-hidden="true" />
      <div className="cx-wrap">
        <h2 id="closing-title">Give your AI the full picture.</h2>
        <p>
          Connect your engineering history and bring its reasoning into every
          conversation with your assistant.
        </p>
        <div className="cx-hero-actions">
          <button className="cx-btn cx-btn-primary" onClick={signup}>
            Get early access
          </button>
          <a className="cx-btn cx-btn-ghost" href={`${docs}#quickstart`}>
            Read the quickstart
          </a>
        </div>
      </div>
    </section>
  );
}

const footer: [string, [string, string][]][] = [
  [
    "Product",
    [
      ["Overview", "#product"],
      ["How it works", "#how-it-works"],
      ["Integrations", "#integrations"],
    ],
  ],
  [
    "Developers",
    [
      ["Quickstart", `${docs}#quickstart`],
      ["Tool reference", `${docs}#explain-context`],
      ["Deploy", `${docs}#deploy`],
      ["Troubleshooting", `${docs}#troubleshooting`],
    ],
  ],
  [
    "Resources",
    [
      ["Documentation", docs],
      ["GitHub", github],
      ["Report an issue", `${github}/issues`],
    ],
  ],
  [
    "Company",
    [
      ["Support", "/support"],
      ["Privacy policy", "/privacy"],
    ],
  ],
];

function Footer() {
  return (
    <footer className="cx-footer">
      <div className="cx-wrap cx-footer-grid">
        <div className="cx-footer-brand">
          <Brand />
          <p>Engineering context for AI coding assistants.</p>
        </div>
        {footer.map(([title, items]) => (
          <div key={title} className="cx-footer-col">
            <h2>{title}</h2>
            <ul>
              {items.map(([name, href]) => {
                const external = href.startsWith("http");
                return (
                  <li key={name}>
                    <a
                      href={href}
                      {...(external
                        ? { target: "_blank", rel: "noreferrer" }
                        : {})}
                    >
                      {name}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="cx-wrap cx-footer-base">
        <span>© {new Date().getFullYear()} Contexa</span>
        <a
          href={github}
          target="_blank"
          rel="noreferrer"
          aria-label="Contexa on GitHub"
        >
          <Logo name="github" size={15} />
        </a>
      </div>
    </footer>
  );
}

export default function Home() {
  const [joining, setJoining] = useState(false);
  const signup = () => setJoining(true);
  return (
    <div className="home" id="top">
      <a href="#main" className="cx-skip">
        Skip to content
      </a>
      <Nav signup={signup} />
      <main id="main">
        <Hero signup={signup} />
        <Features />
        <Workflow />
        <Developers />
        <Integrations />
        <Closing signup={signup} />
      </main>
      <Footer />
      {joining && <SignupDialog close={() => setJoining(false)} />}
    </div>
  );
}
