import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  AlertTriangle, ArrowLeft, ArrowUpRight, BookOpen, Check, Copy, Info,
  KeyRound, LifeBuoy, PanelLeft, Plug, Rocket, Search, Server, Wrench, X,
} from 'lucide-react'
import { Brand, ThemeToggle } from './SiteChrome'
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
    { id: 'claude-ai', title: 'claude.ai' },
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

const keyCommand = `grep '^MCP_API_KEY=' .dev.vars | cut -d= -f2- | tr -d '"'`

/* ---------- Content ---------- */

function Content() {
  return (
    <>
      <Doc id="introduction" eyebrow="Getting started">
        <p className="lead">Contexa is an MCP server that explains the context behind code: why a file exists, what a pull request changed, and the history behind a topic.</p>
        <p>Your AI coding assistant can read your code, but not the discussion that shaped it. Contexa reads pull requests, issues, reviews and commit history from GitHub through a GitHub App. It returns that evidence to your MCP client with instructions for an answer grounded in it, with citations.</p>
        <div className="card-grid">
          <a className="doc-card" href="#quickstart"><Rocket size={20} /><strong>Quickstart</strong><span>Run Contexa locally and connect Claude Code.</span></a>
          <a className="doc-card" href="#explain-context"><BookOpen size={20} /><strong>Tool reference</strong><span>Inputs, query types and response format.</span></a>
          <a className="doc-card" href="#deploy"><Server size={20} /><strong>Deploy</strong><span>Host Contexa on Cloudflare Workers.</span></a>
          <a className="doc-card" href="#troubleshooting"><LifeBuoy size={20} /><strong>Troubleshooting</strong><span>Fix common connection and access errors.</span></a>
        </div>
        <Callout title="Early access">
          <p>Contexa is self-hosted during early access. You run your own server on Cloudflare Workers with your own GitHub App, so your code and discussion never pass through a shared service.</p>
        </Callout>
      </Doc>

      <Doc id="quickstart">
        <p>Run Contexa on your machine and ask Claude Code about a pull request. This takes about 10 minutes. You need Node.js 22 or newer, a GitHub account and the <a href="https://docs.anthropic.com/en/docs/claude-code" target="_blank" rel="noreferrer">Claude Code</a> CLI.</p>
        <ol className="steps-list">
          <li>
            <h3>Clone and install</h3>
            <Code>{`git clone ${github}.git
cd contexa
npm install`}</Code>
          </li>
          <li>
            <h3>Create a GitHub App</h3>
            <p>Follow <a href="#github-app">Create the GitHub App</a>. Note the App ID and installation ID, and convert the private key to PKCS#8.</p>
          </li>
          <li>
            <h3>Add your credentials</h3>
            <p>Create <code>.dev.vars</code> in the project root as described in <a href="#configuration">Configuration</a>.</p>
          </li>
          <li>
            <h3>Start the server</h3>
            <Code>npm run dev</Code>
            <p>The server listens at <code>http://localhost:8787/mcp</code>.</p>
          </li>
          <li>
            <h3>Connect Claude Code</h3>
            <Code>{`claude mcp add --transport http contexa-local http://localhost:8787/mcp \\
  --header "Authorization: Bearer $(${keyCommand})"`}</Code>
          </li>
          <li>
            <h3>Ask a question</h3>
            <p>Start a new Claude Code conversation and ask:</p>
            <blockquote>Use explain_context to explain PR 1</blockquote>
          </li>
        </ol>
      </Doc>

      <Doc id="how-it-works">
        <p>Contexa runs as a Cloudflare Worker that speaks MCP over Streamable HTTP. One call from your assistant follows four steps:</p>
        <ol className="flow">
          <li><b>Authenticate.</b> The Worker checks the API key in the header or URL. Requests without a valid key get <code>401</code>.</li>
          <li><b>Resolve the query.</b> Contexa reads <code>query</code> as an issue, a pull request, a file path or a search topic. See <a href="#queries">Query types</a>.</li>
          <li><b>Gather evidence.</b> It reads from GitHub as your GitHub App, with read-only permissions, and truncates long text to keep responses small.</li>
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
        <p>Claude Code sends the key in a header. Add the server with the URL of your local or deployed Worker:</p>
        <Code title="Local server">{`claude mcp add --transport http contexa-local http://localhost:8787/mcp \\
  --header "Authorization: Bearer $(${keyCommand})"`}</Code>
        <Code title="Deployed server">{`claude mcp add --transport http contexa https://contexa.<your-subdomain>.workers.dev/mcp \\
  --header "Authorization: Bearer <MCP_API_KEY>"`}</Code>
        <p>Run <code>claude mcp list</code> and check that the server shows as connected. Then start a new conversation.</p>
      </Doc>

      <Doc id="claude-ai">
        <p>claude.ai connectors can’t send custom headers, so put the key in the URL.</p>
        <ol>
          <li>Open <b>Settings → Connectors → Add custom connector</b>.</li>
          <li>Enter <code>{'https://contexa.<your-subdomain>.workers.dev/mcp?key=<MCP_API_KEY>'}</code> as the URL. Leave the OAuth fields empty.</li>
          <li>Start a new chat, turn on the connector and ask: “Use explain_context to explain PR 1”.</li>
        </ol>
        <p>claude.ai can only reach a deployed server, not <code>localhost</code>. If you change the URL or key, remove the connector and add it again.</p>
        <Callout tone="warning" title="Treat the URL like a password">
          <p>Anyone with a URL that includes the key can read every repository your GitHub App can access. Don’t paste it into shared documents or tickets.</p>
        </Callout>
      </Doc>

      <Doc id="mcp-inspector">
        <p>Use MCP Inspector to call the tool directly while you develop.</p>
        <Code>npx @modelcontextprotocol/inspector</Code>
        <ol>
          <li>Set <b>Transport Type</b> to <b>Streamable HTTP</b>.</li>
          <li>Enter <code>{'http://localhost:8787/mcp?key=<MCP_API_KEY>'}</code>. Alternatively, enter the URL without the key and under <b>Authentication</b>, set <b>Header Name</b> to <code>Authorization</code> and <b>Bearer Token</b> to your key.</li>
          <li>Click <b>Connect</b>, open <b>Tools → List Tools</b> and choose <code>explain_context</code>.</li>
          <li>Enter a <code>query</code> such as <code>PR 1</code> and click <b>Run Tool</b>.</li>
        </ol>
        <p>A working connection shows <code>POST /mcp</code> with status 200, and no <code>Discovery</code> or <code>Registration</code> requests.</p>
      </Doc>

      <Doc id="curl">
        <p>Any MCP client that supports Streamable HTTP can connect, including Cursor, GitHub Copilot, Codex and Windsurf. Give it the server URL and send the key either as a <code>Authorization: Bearer</code> header or as the <code>key</code> URL parameter. See your client’s documentation for where to add a remote server.</p>
        <p>To test with curl:</p>
        <Code title="Call the server with curl">{`KEY=$(${keyCommand})
call() {
  curl -sS --compressed "http://localhost:8787/mcp?key=$KEY" \\
    -H 'Content-Type: application/json' \\
    -H 'Accept: application/json, text/event-stream' \\
    -d "$1"
}

# List tools
call '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'

# Explain a pull request in the default repository
call '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"explain_context","arguments":{"query":"PR 1"}}}'

# Explain a file in another repository
call '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"explain_context","arguments":{"query":"README.md","repo":"another-repo"}}}'`}</Code>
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
          [<code>MCP_API_KEY</code>, <>The key clients must send. Generate one with <code>openssl rand -hex 32</code>.</>],
          [<code>GITHUB_PRIVATE_KEY</code>, 'The PKCS#8 private key, on one line in .dev.vars.'],
          [<code>GITHUB_WEBHOOK_SECRET</code>, <>The webhook secret. Only needed for <a href="#webhooks">webhook snapshots</a> but listed as required in <code>wrangler.jsonc</code>.</>],
        ]} />
        <Code title=".dev.vars">{`GITHUB_APP_ID="123456"
GITHUB_INSTALLATION_ID="12345678"
GITHUB_ALLOWED_OWNER="your-github-username"
GITHUB_ALLOWED_REPO="your-default-repo"
MCP_API_KEY="<output of: openssl rand -hex 32>"`}</Code>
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
        <p>The server runs at <code>http://localhost:8787/mcp</code>. To print a URL that includes your key:</p>
        <Code>{`echo "http://localhost:8787/mcp?key=$(${keyCommand})"`}</Code>
        <p>Run the tests with <code>npm test</code>.</p>
      </Doc>

      <Doc id="deploy">
        <p>Upload each variable as a Worker secret, then deploy. Each command prompts for the value and hides your input.</p>
        <Code>{`npx wrangler secret put GITHUB_APP_ID
npx wrangler secret put GITHUB_INSTALLATION_ID
npx wrangler secret put GITHUB_ALLOWED_OWNER
npx wrangler secret put GITHUB_ALLOWED_REPO
npx wrangler secret put MCP_API_KEY
npx wrangler secret put GITHUB_WEBHOOK_SECRET
npx wrangler secret put GITHUB_PRIVATE_KEY < ~/github-app-pkcs8.pem

npm run deploy`}</Code>
        <p>Run <code>npx wrangler secret list</code> to check that all seven names are set. Your server is then available at <code>{'https://contexa.<your-subdomain>.workers.dev/mcp'}</code>.</p>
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
        <p>Every request to <code>/mcp</code> must include <code>MCP_API_KEY</code> in one of two ways:</p>
        <Table head={['Method', 'Format', 'Use with']} rows={[
          ['Header', <code>{'Authorization: Bearer <MCP_API_KEY>'}</code>, 'Claude Code, curl, MCP Inspector and most clients'],
          ['URL parameter', <code>{'/mcp?key=<MCP_API_KEY>'}</code>, 'claude.ai connectors and clients that can’t send headers'],
        ]} />
        <p>Contexa compares keys in constant time. Requests without a valid key get <code>401 Unauthorized</code>.</p>
        <p>To rotate the key, run <code>npx wrangler secret put MCP_API_KEY</code> and update every client.</p>
        <Callout tone="warning" title="No OAuth support">
          <p>Contexa doesn’t support OAuth. Clients that respond to a <code>401</code> by starting OAuth fail with errors such as <code>Dynamic Client Registration rejected (HTTP 401)</code>. Send the key instead.</p>
        </Callout>
      </Doc>

      <Doc id="errors">
        <p>Tool errors return <code>isError: true</code> with a message in the form <code>{'Could not load "<query>": <reason>.'}</code></p>
        <Table head={['Reason or status', 'Meaning']} rows={[
          [<code>not found, or the GitHub App can't access that repository</code>, 'The PR, issue, file or repository doesn’t exist, or the App isn’t installed on it.'],
          [<code>{'GitHub request failed (<status>)'}</code>, 'GitHub returned another error status, such as 403 for rate limiting.'],
          [<code>{'Invalid repo "<value>"'}</code>, <>The <code>repo</code> input isn’t <code>repo</code> or <code>owner/repo</code>.</>],
          [<code>network error</code>, 'Contexa couldn’t reach GitHub or sign in as the App. Check the GitHub variables.'],
          [<code>401 Unauthorized</code>, 'HTTP status. The key is missing or wrong.'],
          [<code>500 Server is missing MCP_API_KEY</code>, 'HTTP status. The server has no key configured.'],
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
          [<><code>Dynamic Client Registration rejected (HTTP 401)</code>, or failing <code>/register</code> and <code>/.well-known/…</code> requests</>, <>The client didn’t send the key and fell back to OAuth. Add <code>?key=</code> to the URL or set the <code>Authorization</code> header, clear the client’s saved OAuth state and connect again. In MCP Inspector, use a private window or restart it.</>],
          [<><code>401 Unauthorized</code> with the key included</>, <>The key doesn’t match. Locally, restart <code>npm run dev</code> after editing <code>.dev.vars</code>. Deployed, set the secret again.</>],
          [<code>network error</code>, <><code>GITHUB_PRIVATE_KEY</code> is missing or not PKCS#8, or another GitHub variable is missing.</>],
          [<code>not found, or the GitHub App can't access that repository</code>, 'Check the number or path, and that the App is installed on the repository.'],
          [<code>Schema appears to be from zod 3</code>, <>Install zod 4: <code>npm install zod@^4.6.7</code>.</>],
          ['The claude.ai connector asks you to sign in again', <>Its URL is missing <code>?key=</code>. Remove the connector and add it with the full URL.</>],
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
    target?.scrollIntoView()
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
            <ThemeToggle />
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
            <span className="eyebrow">Documentation</span>
            <h1>Build with <span className="accent-text">Contexa.</span></h1>
            <p>Set up the Contexa MCP server, connect your AI coding assistant and trace any change back to the decision behind it.</p>
            <div className="docs-meta"><KeyRound size={15} />Self-hosted · MCP over Streamable HTTP · GitHub App, read-only</div>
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
