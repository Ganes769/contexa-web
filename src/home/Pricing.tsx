import { Check } from "lucide-react";
import { dashboardUrl, installUrl, signInUrl, type Session } from "../auth";
import MarketingPage from "./MarketingPage";
import { Reveal } from "./ui";

const plans = [
  {
    name: "Personal",
    price: "$0",
    unit: "for individuals",
    description: "Connect your own AI assistant to your GitHub repositories.",
    features: [
      "Works with Claude, ChatGPT and Codex",
      "The history behind files, pull requests and issues",
      "Search GitHub, and Jira if you connect it",
      "A dashboard for your repositories",
      "Read-only access to GitHub and Jira",
    ],
  },
  {
    name: "Team",
    price: "Pricing coming soon",
    description: "Install Contexa for your GitHub organization so teammates can use their own assistants with the repositories they can access.",
    features: [
      "Everything in Personal",
      "Install on your GitHub organization",
      "You choose which repositories the app can read",
      "Each teammate signs in with their own GitHub account",
      "Repositories grouped by organization on the dashboard",
    ],
  },
];

const questions = [
  [
    "What can Contexa see?",
    "Only repositories your own GitHub account can read, and it can't change them. Jira access is read-only too.",
  ],
  [
    "Who can install it for an organization?",
    "An organization owner can install the GitHub App. If you aren't one, GitHub lets you send the owner a request to approve it.",
  ],
  [
    "What does Team cost?",
    "Team pricing isn't decided yet. Nothing on this site asks for payment details.",
  ],
  [
    "Can I run it myself?",
    <>Yes. The <a href="/docs#github-app">self-hosting guide</a> explains how to run your own server.</>,
  ],
] as const;

function Action({ team, session, signup }: { team: boolean; session: Session; signup: () => void }) {
  // Without the App's slug there is no install page to send anyone to.
  if (team && !installUrl) {
    return (
      <button type="button" className="cx-btn cx-btn-ghost" onClick={signup}>
        Get team early access
      </button>
    );
  }

  // Which link is right depends on the session, so wait for it.
  if (session.status === "loading") {
    return (
      <button type="button" className={`cx-btn ${team ? "cx-btn-ghost" : "cx-btn-primary"}`} disabled>
        Checking sign-in…
      </button>
    );
  }

  const signedIn = session.status === "signed-in";
  const [href, label] = !signedIn
    ? [signInUrl, team ? "Sign in to set up your team" : "Sign in with GitHub"]
    : team
      ? [installUrl!, "Install for your organization"]
      : [dashboardUrl, "Go to dashboard"];

  return (
    <a className={`cx-btn ${team ? "cx-btn-ghost" : "cx-btn-primary"}`} href={href}>
      {label}
    </a>
  );
}

export default function Pricing() {
  return (
    <MarketingPage>
      {(signup, session) => (
        <section className="cx-wrap cx-pricing" aria-labelledby="pricing-title">
          <title>Pricing — Contexa</title>
          <h1 id="pricing-title">Pricing</h1>
          <p className="cx-pricing-intro">
            Start on your own for free. Bring in your organization when your team is ready.
          </p>
          <Reveal className="cx-plans">
            {plans.map(plan => (
              <article key={plan.name} className="cx-plan">
                <h2>{plan.name}</h2>
                <p className="cx-plan-price">
                  {plan.price}
                  {plan.unit && <small>{plan.unit}</small>}
                </p>
                <p>{plan.description}</p>
                <ul>
                  {plan.features.map(feature => (
                    <li key={feature}>
                      <Check size={15} aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Action team={plan.name === "Team"} session={session} signup={signup} />
                <p className="cx-plan-note">
                  {plan.name === "Team" && installUrl && session.status === "signed-out"
                    ? "After signing in, choose “Install for your organization” on the dashboard."
                    : "No payment details needed."}
                </p>
              </article>
            ))}
          </Reveal>
          <div className="cx-faq">
            <h2>Questions</h2>
            {questions.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}
    </MarketingPage>
  );
}
