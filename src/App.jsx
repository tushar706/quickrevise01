import { useState, useEffect } from 'react'
import { T } from './theme'
import { SAMPLE_ARTICLES } from './data'
import Sidebar from './components/Sidebar'
import ArticleList from './components/ArticleList'
import ArticleEditor from './components/ArticleEditor'
import MediaLibrary from './components/MediaLibrary'

export default function App() {
  const [view,        setView]       = useState('list')
  const [articles,    setArticles]   = useState(SAMPLE_ARTICLES)
  const [editing,     setEditing]    = useState(null)
  const [sidebarOpen, setSidebar]    = useState(true)
  const [mobileMenu,  setMobileMenu] = useState(false)
  const [isMobile,    setIsMobile]   = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const openNew  = ()  => { setEditing(null);    setView('editor') }
  const openEdit = (a) => { setEditing(a);       setView('editor') }
  const openList = ()  => { setEditing(null);    setView('list')   }
  const openMedia= ()  => { setView('media') }

  const handleSave = (data) => {
    if (editing) {
      setArticles(prev => prev.map(a => a.id === editing.id ? { ...a, ...data } : a))
    } else {
      setArticles(prev => [{ id: Date.now(), ...data }, ...prev])
    }
    openList()
  }

  const handleDelete = (id) => {
    if (window.confirm('Delete this article?')) {
      setArticles(prev => prev.filter(a => a.id !== id))
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', background: T.bg, fontFamily: "'Inter',system-ui,sans-serif", color: T.text, overflow: 'hidden' }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { overflow: hidden; }
        input, textarea, select { font-family: 'Inter', system-ui, sans-serif; font-size: 16px; }
        input:focus, textarea:focus, select:focus { border-color: #2f81f7 !important; outline: none; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-thumb { background: #30363d; border-radius: 3px; }
        select option { background: #1c2128; color: #e6edf3; }
        input::placeholder, textarea::placeholder { color: #7d8590; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:translateY(0) } }
        .fade-up { animation: fadeUp .2s ease forwards; }
        @keyframes slideIn { from { transform:translateX(-100%) } to { transform:translateX(0) } }
        .slide-in { animation: slideIn .25s ease forwards; }
      `}</style>

      {/* ── Desktop Sidebar (hidden on mobile) ── */}
      {!isMobile && (
        <Sidebar
          view={view}
          onNav={(v) => v === 'media' ? openMedia() : setView(v)}
          onNewArticle={openNew}
          collapsed={!sidebarOpen}
          onToggle={() => setSidebar(p => !p)}
        />
      )}

      {/* ── Mobile sidebar overlay ── */}
      {isMobile && mobileMenu && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 400, display: 'flex' }}>
          <div className="slide-in" style={{ width: 260, background: T.surface, borderRight: `1px solid ${T.border}`, height: '100%', overflow: 'auto', flexShrink: 0 }}>
            <Sidebar
              view={view}
              onNav={(v) => { v === 'media' ? openMedia() : setView(v); setMobileMenu(false) }}
              onNewArticle={() => { openNew(); setMobileMenu(false) }}
              collapsed={false}
              onToggle={() => setMobileMenu(false)}
            />
          </div>
          <div style={{ flex: 1, background: 'rgba(0,0,0,0.6)' }} onClick={() => setMobileMenu(false)} />
        </div>
      )}

      {/* ── Main Content ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

        {/* Top bar */}
        <div style={{ height: 50, background: T.surface, borderBottom: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', padding: '0 12px', gap: 10, flexShrink: 0 }}>
          {/* Mobile hamburger */}
          {isMobile && (
            <button onClick={() => setMobileMenu(true)}
              style={{ background: 'none', border: `1px solid ${T.border}`, borderRadius: 7, padding: '6px 10px', color: T.text, cursor: 'pointer', fontSize: 16, flexShrink: 0 }}>
              ☰
            </button>
          )}
          <div style={{ fontSize: 14, fontWeight: 700, color: T.heading, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {view === 'list' ? 'All Articles' : view === 'editor' ? (editing ? 'Edit Article' : 'New Article') : 'Media Library'}
          </div>
          {view === 'list' && (
            <button onClick={openNew} style={primaryBtn}>
              {isMobile ? '+' : '+ New Article'}
            </button>
          )}
        </div>

        {/* View content */}
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex' }}>
          {view === 'list' && (
            <ArticleList articles={articles} onNew={openNew} onEdit={openEdit} onDelete={handleDelete} isMobile={isMobile} />
          )}
          {view === 'editor' && (
            <ArticleEditor article={editing} onSave={handleSave} onBack={openList} isMobile={isMobile} />
          )}
          {view === 'media' && (
            <div style={{ flex: 1, overflow: 'auto', padding: '20px 16px' }}>
              <h1 style={{ fontSize: 18, fontWeight: 800, color: T.heading, marginBottom: 20 }}>Media Library</h1>
              <MediaLibrary
                onInsert={(url) => { navigator.clipboard.writeText(url).then(() => alert('URL copied!')).catch(() => alert('URL: ' + url)) }}
                onClose={() => {}}
                uploadFolder="general"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const primaryBtn = { background: '#2f81f7', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit', whiteSpace: 'nowrap' }
