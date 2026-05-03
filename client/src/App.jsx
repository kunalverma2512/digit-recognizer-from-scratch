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
    <nav className="fixed top-0 left-0 right-0 h-[60px] bg-white border-b border-[#E8EAED] flex items-center justify-between px-4 md:px-8 z-[100]">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 rounded-full bg-[#1A73E8] shrink-0" />
        <span className="text-[15px] font-semibold text-[#202124] font-['Inter',sans-serif]">
          NeuralNet
        </span>
      </div>

      {/* Nav links */}
      <div className="flex items-center gap-4 md:gap-7">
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
