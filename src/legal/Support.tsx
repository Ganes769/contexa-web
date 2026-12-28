import { docs } from '../home/ui'
import { contactEmail, issuesUrl } from './contact'
import LegalPage from './LegalPage'

export default function Support() {
  return (
    <LegalPage title="Support" intro="Help with connecting and using Contexa.">
      <h2>Get help</h2>
      <p>Open an issue on <a href={issuesUrl} target="_blank" rel="noreferrer">GitHub</a>. Say which assistant you use, what you asked, what happened and roughly when.</p>
      <p>Issues are public. Don’t include tokens, private code, ticket text or personal information.</p>
      {contactEmail && <p>For anything private, email <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</p>}

      <h2>Common problems</h2>
      <h3>Your assistant asks you to sign in again</h3>
      <p>Your sign-in expired or GitHub access was revoked. Sign in again from the assistant.</p>
      <h3>“Couldn’t connect” after choosing Allow</h3>
      <p>The page was open for over ten minutes, was already used, or the browser lost its cookies. Start connecting again from your assistant.</p>
      <h3>A repository or pull request is “not found”</h3>
      <p>Contexa can read only what your GitHub account can read. Check the repository name (<code>owner/repo</code>) and your access to it.</p>
      <h3>Jira access expired or was revoked</h3>
      <p>Open your <a href="/dashboard">dashboard</a> and connect Jira again.</p>
      <p>More answers are in the <a href={`${docs}#troubleshooting`}>troubleshooting guide</a> and the <a href={`${docs}#quickstart`}>quickstart</a>.</p>

      <h2>Disconnect Contexa</h2>
      <ul>
        <li>Remove the Contexa server or connector from your assistant.</li>
        <li>Revoke the Contexa app in your GitHub settings, under Applications.</li>
        <li>Disconnect Jira from your dashboard.</li>
      </ul>
      <p>To have stored data deleted, see <a href="/privacy#your-choices">your choices</a>.</p>
    </LegalPage>
  )
}
