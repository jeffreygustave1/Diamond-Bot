import { useEffect, useState, type FormEvent } from 'react';
import './sites.css';

type Site = {
  id: string;
  name: string;
  origin: string;
  public_key_prefix: string;
  welcome_message: string;
  theme_color: string;
  is_enabled: number;
  created_at: string;
};

type SiteKeyNotice = { siteName: string; key: string };

type Props = { signedIn: boolean; onSignIn: () => void };

export function SitesDashboard({ signedIn, onSignIn }: Props) {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busySite, setBusySite] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [keyNotice, setKeyNotice] = useState<SiteKeyNotice | null>(null);
  const [name, setName] = useState('');
  const [origin, setOrigin] = useState('');
  const [welcome, setWelcome] = useState('Hi! How can I help?');
  const [color, setColor] = useState('#2563eb');

  async function loadSites() {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/sites', { credentials: 'include', cache: 'no-store' });
      const data = await response.json() as { sites?: Site[]; error?: string };
      if (!response.ok) throw new Error(response.status === 401 ? 'Sign in to manage your website installations.' : response.status === 404 ? 'The website dashboard is published, but its production API update is still waiting to be deployed.' : 'Could not load your websites.');
      setSites(data.sites || []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load your websites.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (signedIn) void loadSites();
    else setSites([]);
  }, [signedIn]);

  async function createSite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const parsed = new URL(origin.trim());
      const local = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
      if (parsed.username || parsed.password || parsed.pathname !== '/' || parsed.search || parsed.hash || (parsed.protocol !== 'https:' && !(local && parsed.protocol === 'http:'))) {
        throw new Error('Enter a website origin only, such as https://example.com.');
      }
      const response = await fetch('/api/sites', {
        method: 'POST', credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, origin: parsed.origin, welcome_message: welcome, theme_color: color }),
      });
      const data = await response.json() as { site?: Site; public_site_key?: string; message?: string; error?: string };
      if (response.status === 404) throw new Error('The website integrations API is not deployed yet. Complete the production Worker deployment first.');
      if (!response.ok || !data.site || !data.public_site_key) throw new Error(data.message || 'Could not register this website.');
      setKeyNotice({ siteName: data.site.name, key: data.public_site_key });
      setSites((current) => [data.site!, ...current]);
      setName('');
      setOrigin('');
      setNotice('Website registered. Save its public key below; it is shown only once.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not register this website.');
    } finally {
      setSaving(false);
    }
  }

  async function rotateKey(site: Site) {
    setBusySite(site.id);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/sites/${encodeURIComponent(site.id)}/rotate-key`, { method: 'POST', credentials: 'include' });
      const data = await response.json() as { public_site_key?: string; error?: string };
      if (!response.ok || !data.public_site_key) throw new Error("Could not rotate this site key.");
      setKeyNotice({ siteName: site.name, key: data.public_site_key });
      setNotice('The previous key is invalid. Update the installation with this replacement key.');
      await loadSites();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not rotate this key.');
    } finally {
      setBusySite('');
    }
  }

  async function setEnabled(site: Site, enabled: boolean) {
    setBusySite(site.id);
    setError('');
    try {
      const response = enabled
        ? await fetch(`/api/sites/${encodeURIComponent(site.id)}`, {
            method: 'PATCH', credentials: 'include',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ is_enabled: true }),
          })
        : await fetch(`/api/sites/${encodeURIComponent(site.id)}`, { method: 'DELETE', credentials: 'include' });
      if (!response.ok) throw new Error('Could not update this installation.');
      setSites((current) => current.map((item) => item.id === site.id ? { ...item, is_enabled: enabled ? 1 : 0 } : item));
      setNotice(enabled ? 'Website installation enabled.' : 'Website installation disabled.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not update this installation.');
    } finally {
      setBusySite('');
    }
  }

  async function copyKey() {
    if (!keyNotice) return;
    try {
      await navigator.clipboard.writeText(keyNotice.key);
      setNotice('Public site key copied.');
    } catch {
      setError('Clipboard access was blocked. Select and copy the key manually.');
    }
  }

  if (!signedIn) {
    return <section className="sites-dashboard">
      <div className="sites-hero"><span className="eyebrow">DIAMOND BOT · WEBSITE INTEGRATIONS</span><h2>One bot.<br/><em>Every website.</em></h2><p>Register your website, control its own settings, and prepare a dedicated Diamond Bot installation.</p></div>
      <div className="sites-empty"><span className="sites-icon">◇</span><h3>Sign in to manage website integrations.</h3><p>Your registered websites and public site keys belong to your Diamond Bot account.</p><button className="primary-button" onClick={onSignIn}>Sign in or create account <span>→</span></button></div>
    </section>;
  }

  return <section className="sites-dashboard">
    <div className="sites-hero"><span className="eyebrow">DIAMOND BOT · WEBSITE INTEGRATIONS</span><h2>One bot.<br/><em>Every website.</em></h2><p>Give each website its own installation and settings. Your sites stay separated under your account.</p></div>
    <div className="sites-status-strip"><span className="sites-status-dot"/><span>Website installation API</span><small>Initial setup · More integration features coming next</small></div>
    {error && <p className="community-error" role="alert">{error}</p>}
    {notice && <p className="sites-notice" role="status">{notice}</p>}
    {keyNotice && <section className="site-key-card">
      <div><span className="eyebrow">SAVE THIS PUBLIC SITE KEY</span><h3>{keyNotice.siteName}</h3><p>This key identifies the website installation. It is not an admin password, but copy it now because the full value is shown only once.</p></div>
      <code>{keyNotice.key}</code>
      <p>Paste this one-line snippet into your website just before its closing &lt;/body&gt; tag:</p>
      <code className="widget-install-code">{'<script src="https://diamond-bot.pages.dev/diamond-bot-widget.js" data-site-key="' + keyNotice.key + '" defer></script>'}</code>
      <div className="site-key-actions"><button className="primary-button" onClick={() => void copyKey()}>Copy public key</button><button className="text-button" onClick={() => setKeyNotice(null)}>Dismiss</button></div>
    </section>}
    <div className="sites-content-grid">
      <form className="site-create-card" onSubmit={(event) => void createSite(event)}>
        <span className="eyebrow">NEW INSTALLATION</span><h3>Connect a website</h3><p>Start by registering the exact website origin where Diamond Bot will be used.</p>
        <label>Website name<input value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={60} placeholder="My community website" required/></label>
        <label>Website origin<input value={origin} onChange={(event) => setOrigin(event.target.value)} type="url" placeholder="https://example.com" required/><small>Use the main origin only—no page path. HTTPS is required for public websites.</small></label>
        <label>Welcome message<input value={welcome} onChange={(event) => setWelcome(event.target.value)} maxLength={240}/></label>
        <label className="site-color-label">Widget accent color<input type="color" value={color} onChange={(event) => setColor(event.target.value)}/></label>
        <button className="primary-button" type="submit" disabled={saving || name.trim().length < 2 || !origin.trim()}>{saving ? 'Registering…' : '＋ Register website'}</button>
      </form>
      <section className="site-list-card">
        <div className="sites-list-heading"><div><span className="eyebrow">YOUR INSTALLATIONS</span><h3>Connected websites</h3></div><span>{sites.length} TOTAL</span></div>
        {loading ? <p className="chat-muted">Loading your websites…</p> : sites.length ? <div className="site-list">{sites.map((site) => <article className="site-row" key={site.id}>
          <div className="site-row-main"><span className="site-favicon">◇</span><div><strong>{site.name}</strong><a href={site.origin} target="_blank" rel="noreferrer">{site.origin}</a><small>Key: {site.public_key_prefix}…</small></div><span className={site.is_enabled ? 'site-state enabled' : 'site-state disabled'}>{site.is_enabled ? 'Enabled' : 'Disabled'}</span></div>
          <div className="site-row-actions"><button disabled={busySite === site.id} onClick={() => void rotateKey(site)}>Rotate key</button><button disabled={busySite === site.id} onClick={() => void setEnabled(site, !site.is_enabled)}>{site.is_enabled ? 'Disable' : 'Enable'}</button></div>
        </article>)}</div> : <div className="sites-empty compact"><span className="sites-icon">✧</span><strong>No websites registered yet.</strong><p>Your first installation will appear here.</p></div>}
      </section>
    </div>
    <div className="sites-next-step"><strong>Widget status</strong><p>The embeddable chat panel and conversation storage are being introduced. The current widget clearly identifies that its AI response engine is not connected yet; do not present it to visitors as a fully AI-powered support agent.</p></div>
  </section>;
}
