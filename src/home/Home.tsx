import { motion } from "framer-motion";
import Demo from "./Demo";
import MarketingPage from "./MarketingPage";
import { Developers, Features, Integrations, Workflow } from "./Sections";
import { docs, ease } from "./ui";

type SignupProps = { signup: () => void };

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

export default function Home() {
  return (
    <MarketingPage>
      {signup => <>
        <Hero signup={signup} />
        <Features />
        <Workflow />
        <Developers />
        <Integrations />
        <Closing signup={signup} />
      </>}
    </MarketingPage>
  );
}
