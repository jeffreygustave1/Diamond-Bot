import { useState } from 'react';

type Section = 'Overview' | 'Communities' | 'Messages' | 'Music' | 'Watch parties' | 'Events' | 'Dashboard';

const sections: { label: Section; icon: string; detail: string }[] = [
  { label: 'Overview', icon: '⌂', detail: 'Your community, all in one place.' },
  { label: 'Communities', icon: '◇', detail: 'Find and manage your communities.' },
  { label: 'Messages', icon: '▤', detail: 'Conversations and channel discussions.' },
  { label: 'Music', icon: '♫', detail: 'Listen together and manage shared queues.' },
  { label: 'Watch parties', icon: '▷', detail: 'Gather around supported video sources.' },
  { label: 'Events', icon: '▦', detail: 'Plan community events and movie nights.' },
  { label: 'Dashboard', icon: '⚙', detail: 'Community settings and moderation tools.' },
];

function App() {
  const [active, setActive] = useState<Section>('Overview');
  const current = sections.find((item) => item.label === active)!;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#home" aria-label="Diamond Bot home">
          <span className="brand-mark">◆</span>
          <span><strong>DIAMOND</strong><small>BOT PLATFORM</small></span>
        </a>
        <div className="workspace-label">YOUR WORKSPACE</div>
        <button className="workspace-switcher"><span className="workspace-avatar">D</span><span><strong>My communities</strong><small>Personal workspace</small></span><span className="chevron">⌄</span></button>
        <nav className="navigation" aria-label="Main navigation">
          <div className="nav-caption">PLATFORM</div>
          {sections.map((item) => (
            <button key={item.label} className={`nav-item ${active === item.label ? 'active' : ''}`} onClick={() => setActive(item.label)}>
              <span className="nav-icon">{item.icon}</span><span>{item.label}</span>
              {item.label === 'Messages' && <span className="nav-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom"><div className="profile-avatar">G</div><div className="profile-copy"><strong>Guest preview</strong><small>Platform preview</small></div><button className="icon-button" aria-label="Profile settings">···</button></div>
      </aside>

      <main className="main-panel">
        <header className="topbar"><div className="breadcrumbs"><span>Diamond Bot</span><span className="crumb-separator">/</span><strong>{active}</strong></div><div className="top-actions"><span className="status-pill"><i /> Platform concept</span><button className="help-button">Help & docs</button><button className="sign-in-button">Sign in <span>↗</span></button></div></header>
        <section className="page-content">
          <div className="welcome-row"><div><div className="eyebrow">THE COMMUNITY PLATFORM</div><h1>{active === 'Overview' ? 'Your people. Your space.' : active}</h1><p>{current.detail}</p></div><div className="welcome-gem">◆</div></div>
          {active === 'Overview' ? (
            <>
              <section className="hero-card"><div className="hero-copy"><div className="hero-kicker">WELCOME TO DIAMOND BOT</div><h2>Everything your community needs.<br /><em>All connected.</em></h2><p>Bring conversations, shared listening, watch parties, events, and community tools into one beautiful home.</p><div className="hero-actions"><button className="primary-button" onClick={() => setActive('Communities')}>Explore communities <span>→</span></button><button className="text-button" onClick={() => setActive('Dashboard')}>Explore the platform</button></div></div><div className="hero-art"><div className="orb orb-one"/><div className="orb orb-two"/><div className="diamond-art">◆</div><div className="orbit orbit-one"/><div className="orbit orbit-two"/></div></section>
              <div className="section-heading"><div><h3>One platform, many possibilities</h3><p>Start with the essentials. Grow at your own pace.</p></div><span className="section-note">YOUR COMMUNITY HUB</span></div>
              <div className="feature-grid">
                <button className="feature-card" onClick={() => setActive('Messages')}><span className="feature-icon blue">▤</span><strong>Community chat</strong><span>Channels, conversations, and member presence.</span><b>Explore chat <i>↗</i></b></button>
                <button className="feature-card" onClick={() => setActive('Music')}><span className="feature-icon violet">♫</span><strong>Music rooms</strong><span>Shared listening, playlists, and synchronized queues.</span><b>Explore music <i>↗</i></b></button>
                <button className="feature-card" onClick={() => setActive('Watch parties')}><span className="feature-icon aqua">▷</span><strong>Watch parties</strong><span>Enjoy supported video together in real time.</span><b>Explore watch parties <i>↗</i></b></button>
                <button className="feature-card" onClick={() => setActive('Dashboard')}><span className="feature-icon gold">⚙</span><strong>Community tools</strong><span>Welcome flows, roles, moderation, and events.</span><b>Explore tools <i>↗</i></b></button>
              </div>
              <div className="bottom-banner"><div><strong>Built for communities of every size.</strong><span>Your space is just getting started.</span></div><span className="banner-sparkle">✧</span></div>
            </>
          ) : (
            <section className="empty-state"><div className="empty-icon">{current.icon}</div><div className="eyebrow">COMING TO DIAMOND BOT</div><h2>{active} is part of the plan.</h2><p>{current.detail} This area is a starting point for the platform build. Its real features will be connected in upcoming development steps.</p><button className="primary-button" onClick={() => setActive('Overview')}>Back to overview <span>→</span></button></section>
          )}
          <footer className="page-footer"><span>◆ DIAMOND BOT</span><span>Independent community platform · Early build</span></footer>
        </section>
      </main>
    </div>
  );
}

export default App;
