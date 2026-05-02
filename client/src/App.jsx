import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import PlaygroundPage from './pages/PlaygroundPage'
import TrainingPage from './pages/TrainingPage'
import ExplainerPage from './pages/ExplainerPage'

function Navbar() {
  const linkBase = {
    textDecoration: 'none',
    fontSize: 14,
    fontWeight: 500,
    padding: '4px 2px',
    borderBottom: '2px solid transparent',
    transition: 'all 200ms ease',
    fontFamily: 'Inter, sans-serif',
  }

  const getNavStyle = ({ isActive }) => ({
    ...linkBase,
    color: isActive ? '#1A73E8' : '#5F6368',
    borderBottomColor: isActive ? '#1A73E8' : 'transparent',
  })

  return (
    <nav style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      height: 60,
      background: '#FFFFFF',
      borderBottom: '1px solid #E8EAED',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingLeft: 32,
      paddingRight: 32,
      zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#1A73E8', flexShrink: 0 }} />
        <span style={{ fontSize: 15, fontWeight: 600, color: '#202124', fontFamily: 'Inter, sans-serif' }}>
          NeuralNet
        </span>
      </div>

      {/* Nav links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        <NavLink to="/" end style={getNavStyle}>Playground</NavLink>
        <NavLink to="/train" style={getNavStyle}>Train</NavLink>
        <NavLink to="/about" style={getNavStyle}>About</NavLink>
      </div>
    </nav>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <div style={{ paddingTop: 60 }}>
        <Routes>
          <Route path="/" element={<PlaygroundPage />} />
          <Route path="/train" element={<TrainingPage />} />
          <Route path="/about" element={<ExplainerPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
