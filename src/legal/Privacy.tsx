import { contactEmail, issuesUrl } from './contact'
import LegalPage from './LegalPage'

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy" intro="What Contexa collects, why, and how to remove it. Last updated 28 December 2026.">
      <p>Contexa connects AI assistants to your engineering history. This policy covers the Contexa website, dashboard and hosted MCP server. If someone else runs their own copy of Contexa, their practices apply to it.</p>

      <h2>What we collect</h2>
      <h3>GitHub sign-in</h3>
      <p>Your GitHub user ID and username, and the access token GitHub issues to Contexa. Assistants you connect also get a GitHub refresh token stored on their behalf, when GitHub issues one. Your assistant receives a Contexa token, never your GitHub token.</p>
      <h3>Connected assistants</h3>
      <p>The name and registration details of each app you allow, and when you connected it.</p>
      <h3>Jira, if you connect it</h3>
      <p>Your Jira site address and ID, and the access and refresh tokens Atlassian issues. Access is read-only.</p>
      <h3>Your requests</h3>
      <p>When you or your assistant ask a question, Contexa receives the query, repository name and any extra text sent with it. It reads the matching pull requests, issues, reviews, commits, file history and Jira issues, and returns them.</p>
      <h3>Stored copies of GitHub items</h3>
      <p>For repositories where the Contexa GitHub App webhook is installed, Contexa stores copies of pull requests, issues and comments, including titles, text and author usernames. They are used when GitHub is unavailable.</p>
      <h3>Early access</h3>
      <p>If you submit your email address to join early access, we use it only to contact you about your invitation.</p>
      <h3>Technical logs</h3>
      <p>Our hosting providers record request data such as IP address, time, address requested and errors, to run and protect the service.</p>

      <h2>Cookies and browser storage</h2>
      <p>Contexa uses only cookies needed for signing in and connecting accounts. The website sign-in cookie lasts up to eight hours, and the GitHub and Jira connection cookies ten minutes. Your browser’s local storage remembers the repository you last chose. The website has no advertising or analytics trackers.</p>

      <h2>How we use it</h2>
      <p>To sign you in, answer your requests, show your dashboard, and keep the service secure and working. We don’t sell your data, use it for advertising or use it to train AI models.</p>

      <h2>Who it is shared with</h2>
      <ul>
        <li><b>Your AI assistant.</b> The content Contexa returns, which can include private code and ticket text, goes to the assistant you connected. That provider’s privacy policy covers what happens to it.</li>
        <li><b>GitHub and Atlassian,</b> to sign you in and read the data you ask for.</li>
        <li><b>Cloudflare and Vercel,</b> which host the service and may process data in other countries.</li>
        <li><b>Authorities,</b> if the law requires it.</li>
      </ul>

      <h2>How long we keep it</h2>
      <ul>
        <li>A website sign-in expires within eight hours and is deleted when you sign out. Expired records are cleared at a later sign-in.</li>
        <li>Jira tokens are kept until you disconnect Jira or Atlassian reports that access was revoked.</li>
        <li>Early access email addresses are kept until the early access programme ends or you ask us to delete them.</li>
        <li>Assistant connections and stored GitHub copies are kept until they expire, are replaced or are deleted on request.</li>
      </ul>

      <h2>Security</h2>
      <p>Connections use HTTPS. Sign-in cookies can’t be read by page scripts, and sessions are stored under a hash of the cookie. No system is completely secure.</p>

      <h2 id="your-choices">Your choices</h2>
      <p>You can sign out, remove Contexa from your assistant, revoke it in your GitHub or Atlassian settings, and disconnect Jira from your <a href="/dashboard">dashboard</a>. Revoking access stops new reads but doesn’t by itself delete stored records.</p>
      <p>Depending on where you live, you may have the right to access, correct or delete your data, object to its use, or complain to your data protection authority.</p>

      <h2>Children</h2>
      <p>Contexa is not meant for children under 16.</p>

      <h2>Changes and contact</h2>
      <p>We’ll update the date above when this policy changes.</p>
      {contactEmail
        ? <p>For privacy requests, email <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</p>
        : <p>For privacy requests, open an issue on <a href={issuesUrl} target="_blank" rel="noreferrer">GitHub</a> asking us to get in touch. Issues are public, so don’t include personal information.</p>}
    </LegalPage>
  )
}
