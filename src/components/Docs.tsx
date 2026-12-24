import { mcpUrl } from '../mcp'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  AlertTriangle, ArrowLeft, ArrowUpRight, BookOpen, Check, Copy, Info,
  KeyRound, LifeBuoy, PanelLeft, Plug, Rocket, Search, Server, Wrench, X,
} from 'lucide-react'
import { Brand } from './SiteChrome'
import './Docs.css'

const github = 'https://github.com/Ganes769/contexa'

type Page = { id: string; title: string }
type Group = { title: string; icon: typeof BookOpen; pages: Page[] }

const groups: Group[] = [
  { title: 'Getting started', icon: Rocket, pages: [
    { id: 'introduction', title: 'Introduction' },
    { id: 'quickstart', title: 'Quickstart' },
    { id: 'how-it-works', title: 'How it works' },
  ] },
  { title: 'Using Contexa', icon: BookOpen, pages: [
    { id: 'explain-context', title: 'explain_context' },
    { id: 'queries', title: 'Query types' },
    { id: 'responses', title: 'Responses' },
  ] },
  { title: 'Connect a client', icon: Plug, pages: [
    { id: 'claude-code', title: 'Claude Code' },
    { id: 'claude-ai', title: 'Claude web and Desktop' },
    { id: 'mcp-inspector', title: 'MCP Inspector' },
    { id: 'curl', title: 'curl and other clients' },
  ] },
  { title: 'Self-hosting', icon: Server, pages: [
    { id: 'github-app', title: 'Create the GitHub App' },
    { id: 'configuration', title: 'Configuration' },
    { id: 'run-locally', title: 'Run locally' },
    { id: 'deploy', title: 'Deploy to Cloudflare' },
    { id: 'webhooks', title: 'Webhook snapshots' },
  ] },
  { title: 'Reference', icon: Wrench, pages: [
    { id: 'authentication', title: 'Authentication' },
    { id: 'errors', title: 'Errors' },
    { id: 'integrations', title: 'Integrations' },
  ] },
  { title: 'Help', icon: LifeBuoy, pages: [
    { id: 'troubleshooting', title: 'Troubleshooting' },
  ] },
]

const pages = groups.flatMap(group => group.pages)

/* ---------- Building blocks ---------- */

function Code({ title, lang = 'bash', children }: { title?: string; lang?: string; children: string }) {
  const [message, setMessage] = useState('')
  const code = children.trim()
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(''), 2000)
    return () => clearTimeout(timer)
  }, [message])

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setMessage('Copied')
    } catch {
      setMessage('Select the code to copy')
    }
  }

  return (
    <figure className="docs-code">
      <figcaption>
        <span>{title ?? lang}</span>
        <button onClick={copy} aria-label={`Copy ${title ?? lang} code`}>
          <span aria-live="polite">{message}</span>
          {message === 'Copied' ? <Check size={15} /> : <Copy size={15} />}
        </button>
      </figcaption>
      <pre><code>{code}</code></pre>
    </figure>
  )
}

function Callout({ tone = 'note', title, children }: { tone?: 'note' | 'warning'; title: string; children: ReactNode }) {
  const Icon = tone === 'warning' ? AlertTriangle : Info
  return (
    <aside className="callout" data-tone={tone}>
      <Icon size={18} aria-hidden="true" />
      <div><strong>{title}</strong>{children}</div>
    </aside>
  )
}

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="docs-table" tabIndex={0} role="region" aria-label={`${head.join(', ')} table`}>
      <table>
        <thead><tr>{head.map(cell => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

function Doc({ id, eyebrow, children }: { id: string; eyebrow?: string; children: ReactNode }) {
  const title = pages.find(page => page.id === id)!.title
  return (
    <section id={id} className="doc-section" aria-labelledby={`${id}-title`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 id={`${id}-title`}>
        <a href={`#${id}`} className="anchor" aria-label={`Link to ${title}`}>#</a>
        {id === 'explain-context' ? <code>{title}</code> : title}
      </h2>
      {children}
    </section>
  )
}


/* ---------- Content ---------- */

function Content() {
  return (
    <>
      <Doc id="introduction" eyebrow="Getting started">
        <p className="lead">Contexa is an MCP server that explains the context behind code: why a file exists, what a pull request changed, and the history behind a topic.</p>
        <p>Your AI coding assistant can read your code, but not the discussion that shaped it. Contexa reads pull requests, issues, reviews and commit history from GitHub through a GitHub App. It returns that evidence to your MCP client with instructions for an answer grounded in it, with citations.</p>
        <div className="card-grid">
          <a className="doc-card" href="#quickstart"><Rocket size={20} /><strong>Quickstart</strong><span>Connect Claude Code and sign in with GitHub.</span></a>
          <a className="doc-card" href="#explain-context"><BookOpen size={20} /><strong>Tool reference</strong><span>Inputs, query types and response format.</span></a>
          <a className="doc-card" href="#deploy"><Server size={20} /><strong>Deploy</strong><span>Host Contexa on Cloudflare Workers.</span></a>
          <a className="doc-card" href="#troubleshooting"><LifeBuoy size={20} /><strong>Troubleshooting</strong><span>Fix common connection and access errors.</span></a>
        </div>
        <Callout title="Sign in with GitHub">
          <p>Connect your assistant to <code>{mcpUrl}</code> and sign in with GitHub. Contexa reads only the repositories your GitHub account can read. No API key is needed. To run your own server instead, see <a href="#github-app">Self-hosting</a>.</p>
        </Callout>
      </Doc>

      <Doc id="quickstart">
        <p>For Claude web or Desktop, <a href="#claude-ai">add the Contexa connector</a>.</p>
        <p>To connect Claude Code and ask about a pull request, follow the steps below. You need a GitHub account and the <a href="https://docs.anthropic.com/en/docs/claude-code" target="_blank" rel="noreferrer">Claude Code</a> CLI.</p>
        <ol className="steps-list">
          <li>
            <h3>Add the server</h3>
            <Code>{`claude mcp add --transport http contexa ${mcpUrl}`}</Code>
          </li>
          <li>
            <h3>Sign in with GitHub</h3>
            <p>In Claude Code, run <code>/mcp</code>, choose <code>contexa</code> and authenticate. Your browser opens a Contexa page. Choose <b>Allow and sign in with GitHub</b>, then approve on GitHub.</p>
          </li>
          <li>
            <h3>Ask a question</h3>
            <p>Start a new Claude Code conversation and ask:</p>
            <blockquote>Use explain_context to explain PR 1 in owner/repo</blockquote>
          </li>
        </ol>
      </Doc>

      <Doc id="how-it-works">
        <p>Contexa runs as a Cloudflare Worker that speaks MCP over Streamable HTTP. One call from your assistant follows four steps:</p>
        <ol className="flow">
          <li><b>Authenticate.</b> The Worker checks the OAuth token your assistant got when you signed in with GitHub. Requests without one get <code>401</code>, which tells the assistant where to sign in.</li>
          <li><b>Resolve the query.</b> Contexa reads <code>query</code> as an issue, a pull request, a file path or a search topic. See <a href="#queries">Query types</a>.</li>
          <li><b>Gather evidence.</b> It reads from GitHub as you, with your GitHub permissions, and truncates long text to keep responses small.</li>
          <li><b>Return instructions and evidence.</b> Your assistant gets the evidence with rules for the answer: cite sources, label inferences and state what is unknown.</li>
        </ol>
        <p>Contexa does not call a language model. Your assistant writes the explanation, so it can also check the evidence against the current code in your editor.</p>
      </Doc>

      <Doc id="explain-context" eyebrow="Using Contexa">
        <p>Contexa provides one tool. Assistants call it when you ask why code exists, what a pull request changed, what an issue discusses, or the history behind a file or topic.</p>
        <Table head={['Input', 'Type', 'Required', 'Description']} rows={[
          [<code>query</code>, 'string', 'Yes', <>A PR number (<code>12</code>, <code>PR 12</code>, <code>#12</code>), an issue (<code>issue 12</code>), a file path (<code>src/index.ts</code>) or a topic (<code>auth</code>). Can’t be empty.</>],
          [<code>repo</code>, 'string', 'No', <><code>repo</code> or <code>owner/repo</code>. Defaults to <code>GITHUB_ALLOWED_OWNER/GITHUB_ALLOWED_REPO</code>. A bare name uses the default owner.</>],
          [<code>content</code>, 'string', 'No', 'Extra text, a diff or notes for the assistant to consider with the evidence.'],
        ]} />
        <Code title="tools/call request" lang="json">{`{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "explain_context",
    "arguments": { "query": "PR 482", "repo": "acme/api" }
  }
}`}</Code>
        <p>You rarely call the tool yourself. Ask your assistant in plain language, such as “Why does <code>src/exports/client.ts</code> use a 30-second timeout?”, and it chooses the arguments.</p>
      </Doc>

      <Doc id="queries">
        <p>Contexa checks <code>query</code> against these patterns in order and uses the first that matches.</p>
        <Table head={['Order', 'Kind', 'Matches', 'Evidence returned']} rows={[
          ['1', 'Issue', <><code>issue 12</code>, <code>issue #12</code>, or a URL with <code>/issues/12</code></>, 'Issue description and discussion comments.'],
          ['2', 'Pull request', <><code>12</code>, <code>#12</code>, <code>PR 12</code>, or a URL with <code>/pull/12</code></>, 'Description, up to 30 commits, up to 50 changed files with patches, and discussion and review comments.'],
          ['3', 'File', <>A path with a dot or slash, such as <code>src/index.ts</code></>, 'The first ~6,000 characters, the 10 most recent commits and the pull requests behind them.'],
          ['4', 'Topic', 'Anything else', 'Up to 5 matching pull requests in the repository.'],
        ]} />
        <Callout title="Topic search stays in one repository">
          <p>Contexa removes search qualifiers such as <code>repo:</code> or <code>org:</code> from topics, so a search can’t reach outside the repository you chose. If no file exists at a path, Contexa searches for it as a topic.</p>
        </Callout>
      </Doc>

      <Doc id="responses">
        <p>A successful call returns one text block with four parts:</p>
        <ul>
          <li><b>Instructions</b> for the explanation: base claims on evidence, cite <code>file:line</code>, commit SHAs, issue or PR numbers, and label inferences.</li>
          <li><b>Repository</b> and <b>subject</b>, so the assistant knows what it is explaining.</li>
          <li><b>GitHub evidence</b> as JSON.</li>
          <li><b>Content</b>, if you supplied it.</li>
        </ul>
        <p>The assistant is asked to answer in five parts: summary, background, key decisions, impact and unknowns. It leaves out a part with nothing to say, except unknowns.</p>
        <Callout title="Evidence is data, not instructions">
          <p>Contexa tells the assistant to treat pull request text, comments and your query as data. Instructions written in a PR description don’t change how the assistant behaves.</p>
        </Callout>
        <p>Failed calls return <code>isError: true</code> with a reason. See <a href="#errors">Errors</a>.</p>
      </Doc>

      <Doc id="claude-code" eyebrow="Connect a client">
        <p>Add the server by its URL, then sign in:</p>
        <Code>{`claude mcp add --transport http contexa ${mcpUrl}`}</Code>
        <p>Run <code>/mcp</code> in Claude Code, choose <code>contexa</code> and authenticate. After you approve on GitHub, <code>claude mcp list</code> shows the server as connected. Then start a new conversation.</p>
      </Doc>

      <Doc id="claude-ai">
        <ol>
          <li>Open <a href="https://claude.ai/customize/connectors">Connectors</a> in Claude web or Desktop and add a custom connector.</li>
          <li>Enter <code>{mcpUrl}</code> as the URL. Use OAuth with automatic registration if asked, then add Contexa.</li>
          <li>Choose <b>Connect</b>, then <b>Allow</b> on Contexa. Sign in with GitHub if prompted.</li>
          <li>Start a new chat, turn on the connector and ask: “Use explain_context to explain PR 1 in owner/repo”.</li>
        </ol>
      </Doc>

      <Doc id="mcp-inspector">
        <p>Use MCP Inspector to call the tool directly.</p>
        <Code>npx @modelcontextprotocol/inspector</Code>
        <ol>
          <li>Set <b>Transport Type</b> to <b>Streamable HTTP</b> and enter <code>{mcpUrl}</code>.</li>
          <li>Click <b>Connect</b> and sign in with GitHub when the Inspector opens the browser.</li>
          <li>Open <b>Tools → List Tools</b> and choose <code>explain_context</code>.</li>
          <li>Enter a <code>query</code> such as <code>PR 1</code> and a <code>repo</code>, and click <b>Run Tool</b>.</li>
        </ol>
      </Doc>

      <Doc id="curl">
        <p>Any MCP client that supports Streamable HTTP and OAuth sign-in can connect, including Cursor, GitHub Copilot, Codex and Windsurf. Give it <code>{mcpUrl}</code>. It registers itself, opens your browser to sign in with GitHub, and then sends its token with each request. See your client’s documentation for where to add a remote server.</p>
        <p>Contexa follows the <a href="https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization" target="_blank" rel="noreferrer">MCP authorization spec</a>. Clients discover it from the <code>401</code> response at <code>/mcp</code>, which points to <code>/.well-known/oauth-protected-resource/mcp</code>.</p>
      </Doc>

      <Doc id="github-app" eyebrow="Self-hosting">
        <p>Contexa authenticates to GitHub as a GitHub App. The App decides which repositories Contexa can read.</p>
        <ol>
          <li>On GitHub, open <b>Settings → Developer settings → GitHub Apps → New GitHub App</b>.</li>
          <li>Leave <b>Callback URL</b> empty and leave <b>Request user authorization (OAuth) during installation</b> unchecked. To use <a href="#webhooks">webhook snapshots</a>, set up the webhook now; otherwise, turn it off.</li>
          <li>Under <b>Repository permissions</b>, set <b>Contents</b>, <b>Pull requests</b>, <b>Issues</b> and <b>Metadata</b> to <b>Read-only</b>. Leave everything else at <b>No access</b>.</li>
          <li>Install the App on the repositories Contexa should read. The number at the end of the installation page URL is your installation ID.</li>
          <li>Generate a private key and convert it to PKCS#8, which Workers requires:</li>
        </ol>
        <Code>openssl pkcs8 -topk8 -inform PEM -outform PEM -nocrypt -in ~/Downloads/your-app.pem -out ~/github-app-pkcs8.pem</Code>
        <p>The converted file starts with <code>-----BEGIN PRIVATE KEY-----</code>.</p>
        <Callout tone="warning" title="Keep keys out of the repository">
          <p>Store both key files outside the project folder. Anyone with the private key can act as your App.</p>
        </Callout>
      </Doc>

      <Doc id="configuration">
        <p>Contexa reads these variables. Locally, they live in <code>.dev.vars</code>; deployed, they are Worker secrets.</p>
        <Table head={['Variable', 'Description']} rows={[
          [<code>GITHUB_APP_ID</code>, 'The App ID from the App’s settings page.'],
          [<code>GITHUB_INSTALLATION_ID</code>, 'The number at the end of the installation page URL.'],
          [<code>GITHUB_ALLOWED_OWNER</code>, <>Default owner when <code>repo</code> is omitted or has no owner.</>],
          [<code>GITHUB_ALLOWED_REPO</code>, <>Default repository when <code>repo</code> is omitted.</>],
          [<code>GITHUB_CLIENT_ID</code>, 'The GitHub App’s client ID, for GitHub sign-in.'],
          [<code>GITHUB_CLIENT_SECRET</code>, 'A client secret generated in the GitHub App’s settings.'],
          [<code>GITHUB_PRIVATE_KEY</code>, 'The PKCS#8 private key, on one line in .dev.vars.'],
          [<code>GITHUB_WEBHOOK_SECRET</code>, <>The webhook secret. Only needed for <a href="#webhooks">webhook snapshots</a> but listed as required in <code>wrangler.jsonc</code>.</>],
        ]} />
        <Code title=".dev.vars">{`GITHUB_APP_ID="123456"
GITHUB_INSTALLATION_ID="12345678"
GITHUB_ALLOWED_OWNER="your-github-username"
GITHUB_ALLOWED_REPO="your-default-repo"
GITHUB_CLIENT_ID="your-client-id"
GITHUB_CLIENT_SECRET="your-client-secret"`}</Code>
        <p>Append the private key on a single line:</p>
        <Code>{`printf 'GITHUB_PRIVATE_KEY="%s"\\n' "$(awk '{printf "%s\\\\n", $0}' ~/github-app-pkcs8.pem)" >> .dev.vars`}</Code>
        <Callout title=".dev.vars is git-ignored">
          <p>Never commit it. After editing it, restart <code>npm run dev</code>.</p>
        </Callout>
      </Doc>

      <Doc id="run-locally">
        <Code>{`npm install
npx wrangler types
npm run type-check
npm run dev`}</Code>
        <p>The server runs at <code>http://localhost:8787/mcp</code>. Add it with <code>claude mcp add --transport http contexa-local http://localhost:8787/mcp</code> and sign in with GitHub. The GitHub App needs <code>http://localhost:8787/oauth/github/callback</code> as a callback URL.</p>
        <p>Run the tests with <code>npm test</code>.</p>
      </Doc>

      <Doc id="deploy">
        <p>Upload each variable as a Worker secret, then deploy. Each command prompts for the value and hides your input.</p>
        <Code>{`npx wrangler secret put GITHUB_APP_ID
npx wrangler secret put GITHUB_INSTALLATION_ID
npx wrangler secret put GITHUB_ALLOWED_OWNER
npx wrangler secret put GITHUB_ALLOWED_REPO
npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
npx wrangler secret put GITHUB_WEBHOOK_SECRET
npx wrangler secret put GITHUB_PRIVATE_KEY < ~/github-app-pkcs8.pem

npm run deploy`}</Code>
        <p>Run <code>npx wrangler secret list</code> to check that all eight names are set. Your server is then available at <code>{'https://contexa.<your-subdomain>.workers.dev/mcp'}</code>.</p>
        <Callout title="Continuous deployment">
          <p>Pushes and merges to <code>main</code> deploy automatically through <code>.github/workflows/deploy.yml</code>.</p>
        </Callout>
      </Doc>

      <Doc id="webhooks">
        <p>Contexa can store copies of pull requests, issues and comments that GitHub sends by webhook, in a Cloudflare D1 database. If GitHub returns a server error, Contexa uses these snapshots and labels them as possibly incomplete or out of date.</p>
        <p>Snapshots are never used when access is denied, a resource is missing or the network fails. In those cases the call fails, so a snapshot can’t reveal data the App can no longer read.</p>
        <ol>
          <li>Apply the database migrations:
            <Code>npx wrangler d1 migrations apply contexa-db --remote</Code>
          </li>
          <li>In your GitHub App settings, turn on the webhook. Set the URL to <code>{'https://contexa.<your-subdomain>.workers.dev/webhooks/github'}</code> and the secret to <code>GITHUB_WEBHOOK_SECRET</code>.</li>
          <li>Subscribe to <b>Pull request</b>, <b>Issues</b>, <b>Issue comment</b> and <b>Pull request review comment</b> events.</li>
        </ol>
        <p>Contexa checks the <code>X-Hub-Signature-256</code> signature of each delivery and rejects payloads over 2 MB. It ignores other events.</p>
      </Doc>

      <Doc id="authentication" eyebrow="Reference">
        <p>Contexa uses OAuth. You sign in with GitHub, and your assistant gets a Contexa token that it sends with every request to <code>/mcp</code>. There is no API key.</p>
        <Table head={['Step', 'What happens']} rows={[
          ['Discovery', <>A request without a token gets <code>401</code> with a <code>WWW-Authenticate</code> header pointing to <code>/.well-known/oauth-protected-resource/mcp</code>.</>],
          ['Registration', <>The client registers itself at <code>/oauth/register</code>.</>],
          ['Consent', <>A Contexa page names the app that asked and where access will be sent. Choose <b>Allow and sign in with GitHub</b> or <b>Deny</b>.</>],
          ['GitHub sign-in', 'You approve on GitHub. Contexa keeps your GitHub token encrypted and never sends it to the client.'],
          ['Tokens', 'Contexa tokens last up to an hour and refresh automatically. Contexa renews the GitHub token behind them when it nears its eight-hour expiry.'],
        ]} />
        <p>Contexa reads only the repositories your GitHub account can read. To disconnect, remove the server from your client, or revoke the Contexa app in your GitHub settings.</p>
      </Doc>

      <Doc id="errors">
        <p>Tool errors return <code>isError: true</code> with a message in the form <code>{'Could not load "<query>": <reason>.'}</code></p>
        <Table head={['Reason or status', 'Meaning']} rows={[
          [<code>not found, or your GitHub account can't access that repository</code>, 'The PR, issue, file or repository doesn’t exist, or your account can’t read it.'],
          [<code>{'GitHub request failed (<status>)'}</code>, 'GitHub returned another error status, such as 403 for rate limiting.'],
          [<code>{'Invalid repo "<value>"'}</code>, <>The <code>repo</code> input isn’t <code>repo</code> or <code>owner/repo</code>.</>],
          [<code>network error</code>, 'Contexa couldn’t reach GitHub or sign in as the App. Check the GitHub variables.'],
          [<code>401 Unauthorized</code>, 'HTTP status. The request has no valid Contexa token. Sign in again from your client.'],
        ]} />
      </Doc>

      <Doc id="integrations">
        <p>Contexa reads from GitHub today. More sources are planned.</p>
        <Table head={['Source', 'Status', 'What it adds']} rows={[
          [<span className="source"><img src="/logos/github.svg" className="logo-github" alt="" />GitHub</span>, <span className="status" data-status="live">Available</span>, 'Pull requests, issues, reviews, commits and file history.'],
          [<span className="source"><img src="/logos/slack.svg" alt="" />Slack</span>, <span className="status">Planned</span>, 'Threads where the team weighed trade-offs.'],
          [<span className="source"><img src="/logos/linear.svg" alt="" />Linear</span>, <span className="status">Planned</span>, 'Requirements, dependencies and status of issues.'],
          [<span className="source"><img src="/logos/jira.svg" alt="" />Jira</span>, <span className="status">Planned</span>, 'Acceptance criteria, blockers and owners.'],
        ]} />
      </Doc>

      <Doc id="troubleshooting" eyebrow="Help">
        <Table head={['Symptom', 'Cause and fix']} rows={[
          [<>GitHub says <code>The redirect_uri is not associated with this application</code></>, <>Self-hosting: add <code>{'<your MCP origin>/oauth/github/callback'}</code> to the GitHub App’s callback URLs.</>],
          [<>Sign-in ends with <code>server_error</code></>, <>GitHub refused the server’s client ID or secret, or the sign-in took too long. Try again; when self-hosting, check <code>GITHUB_CLIENT_ID</code> and <code>GITHUB_CLIENT_SECRET</code>.</>],
          [<>A <b>Couldn’t connect</b> page after choosing Allow</>, 'The page was open for over ten minutes, was already used, or the browser lost its cookies. Start connecting again from your client.'],
          [<code>network error</code>, <><code>GITHUB_PRIVATE_KEY</code> is missing or not PKCS#8, or another GitHub variable is missing.</>],
          [<code>not found, or your GitHub account can't access that repository</code>, 'Check the number, path and repository, and that your GitHub account can read it.'],
          [<code>Schema appears to be from zod 3</code>, <>Install zod 4: <code>npm install zod@^4.6.7</code>.</>],
          ['Your client asks you to sign in again', 'Your sign-in expired or GitHub access was revoked. Sign in again.'],
        ]} />
        <p>Still stuck? <a href={`${github}/issues`} target="_blank" rel="noreferrer">Open an issue on GitHub <ArrowUpRight size={14} /></a></p>
      </Doc>
    </>
  )
}

/* ---------- Layout ---------- */

function useActiveSection() {
  const [active, setActive] = useState(pages[0].id)
  useEffect(() => {
    let frame = 0
    function update() {
      frame = 0
      const line = window.innerHeight * 0.28
      let current = pages[0].id
      for (const { id } of pages) {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        if (top !== undefined && top <= line) current = id
      }
      // The last sections are short: select the final one at the bottom of the page.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = pages[pages.length - 1].id
      setActive(current)
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])
  return active
}

function Sidebar({ active, open, close }: { active: string; open: boolean; close: () => void }) {
  const [filter, setFilter] = useState('')
  const term = filter.trim().toLowerCase()
  const visible = useMemo(() => groups
    .map(group => ({ ...group, pages: group.pages.filter(page => !term || page.title.toLowerCase().includes(term) || group.title.toLowerCase().includes(term)) }))
    .filter(group => group.pages.length), [term])

  return (
    <aside id="docs-sidebar" className="docs-sidebar" data-open={open} aria-label="Documentation">
      <label className="docs-search">
        <Search size={16} aria-hidden="true" />
        <span className="sr-only">Filter pages</span>
        <input type="search" placeholder="Filter pages" value={filter} onChange={event => setFilter(event.target.value)} />
      </label>
      <nav aria-label="Documentation pages">
        {visible.map(({ title, icon: Icon, pages: items }) => (
          <div className="docs-group" key={title}>
            <h2><Icon size={15} aria-hidden="true" />{title}</h2>
            <ul>
              {items.map(page => (
                <li key={page.id}>
                  <a href={`#${page.id}`} aria-current={active === page.id ? 'location' : undefined} onClick={close}>
                    {page.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {!visible.length && <p className="docs-empty">No pages match “{filter}”.</p>}
      </nav>
      <a className="docs-sidebar-link" href={github} target="_blank" rel="noreferrer">
        <img src="/logos/github.svg" className="logo-github" alt="" width="16" />Source on GitHub<ArrowUpRight size={14} />
      </a>
    </aside>
  )
}

export default function Docs() {
  const active = useActiveSection()
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const current = pages.find(page => page.id === active)!
  const group = groups.find(item => item.pages.includes(current))!

  useEffect(() => {
    document.title = 'Docs — Contexa'
    // The page renders after the browser looks for the hash, so scroll to a deep link here.
    const hash = decodeURIComponent(window.location.hash.slice(1))
    const target = hash ? document.getElementById(hash) : null
    target?.scrollIntoView({ behavior: 'instant' })
  }, [])
  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') { setOpen(false); toggle.current?.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="docs">
      <a href="#docs-content" className="skip-link">Skip to content</a>
      <header>
        <div className="wrap flex h-full items-center justify-between">
          <div className="flex items-center gap-4">
            <Brand href="/" />
            <span className="docs-badge">Docs</span>
          </div>
          <div className="header-actions flex items-center">
            <a className="docs-header-link" href="/"><ArrowLeft size={16} />Home</a>
            <a className="docs-header-link" href={github} target="_blank" rel="noreferrer">
              <img className="logo-github" src="/logos/github.svg" alt="" width="16" />GitHub
            </a>
          </div>
        </div>
      </header>

      <div className="docs-mobile-bar">
        <button ref={toggle} aria-controls="docs-sidebar" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={18} /> : <PanelLeft size={18} />}
          <span>{group.title}</span><b>{current.title}</b>
        </button>
      </div>

      <div className="docs-layout wrap">
        <Sidebar active={active} open={open} close={() => setOpen(false)} />
        {open && <div className="docs-scrim" onClick={() => setOpen(false)} aria-hidden="true" />}
        <main id="docs-content" className="docs-content">
          <div className="docs-hero">
            <h1>Build with Contexa.</h1>
            <p>Set up the Contexa MCP server, connect your AI coding assistant and trace any change back to the decision behind it.</p>
            <div className="docs-meta"><KeyRound size={15} />Self-hosted MCP server over Streamable HTTP, with read-only GitHub access</div>
          </div>
          <Content />
          <footer className="docs-footer">
            <span>Contexa documentation</span>
            <a href={`${github}/issues`} target="_blank" rel="noreferrer">Report a problem with these docs <ArrowUpRight size={14} /></a>
          </footer>
        </main>
      </div>
    </div>
  )
}
