import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useSession, type Session } from "../auth";
import SignupDialog from "../components/SignupDialog";
import Account from "./Account";
import { docs, github, Logo } from "./ui";
import "./home.css";

type SignupProps = { signup: () => void };

const links = [
  ["Product", "/#product"],
  ["How it works", "/#how-it-works"],
  ["Developers", "/#developers"],
  ["Integrations", "/#integrations"],
  ["Pricing", "/pricing"],
  ["Docs", docs],
] as const;

function Brand() {
  return (
    <a className="cx-brand" href="/#top" aria-label="Contexa home">
      <img src="/contexa.svg" width="18" height="18" alt="" />
      Contexa
    </a>
  );
}

function Nav({ signup, session, signOut }: SignupProps & ReturnType<typeof useSession>) {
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
      if (window.innerWidth > 1080) setOpen(false);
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

const footer: [string, [string, string][]][] = [
  [
    "Product",
    [
      ["Overview", "/#product"],
      ["How it works", "/#how-it-works"],
      ["Integrations", "/#integrations"],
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

export default function MarketingPage({ children }: { children: (signup: () => void, session: Session) => ReactNode }) {
  const { session, signOut } = useSession();
  const [joining, setJoining] = useState(false);
  const signup = () => setJoining(true);
  return (
    <div className="home" id="top">
      <a href="#main" className="cx-skip">
        Skip to content
      </a>
      <Nav signup={signup} session={session} signOut={signOut} />
      <main id="main">
        {children(signup, session)}
      </main>
      <Footer />
      {joining && <SignupDialog close={() => setJoining(false)} />}
    </div>
  );
}
