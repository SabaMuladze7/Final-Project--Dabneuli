import { Route, Routes, Link } from 'react-router-dom';
import { Layout } from './components/Layout.jsx';
import { ProtectedRoute, ScrollToTop } from './components/Routing.jsx';
import { IconSprite } from './components/Icon.jsx';
import Home from './pages/Home.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Simulator from './pages/simulator/Simulator.jsx';
import Skills from './pages/Skills.jsx';
import Mentors from './pages/Mentors.jsx';
import MentorProfile from './pages/MentorProfile.jsx';
import Lecture from './pages/Lecture.jsx';
import { Login, Register } from './pages/Auth.jsx';

function NotFound() {
  return (
    <div className="wrap page">
      <section className="card s12">
        <h1>გვერდი ვერ მოიძებნა</h1>
        <p className="mut">ასეთი მისამართი საიტზე არ არის.</p>
        <Link to="/" className="btn pri">მთავარ გვერდზე</Link>
      </section>
    </div>
  );
}

export default function App() {
  return (
    <>
      <IconSprite />
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<main><Dashboard /></main>} />
          <Route path="/simulator" element={<main><Simulator /></main>} />
          <Route path="/skills" element={<main><Skills /></main>} />
          <Route path="/mentors" element={<main><Mentors /></main>} />
          <Route path="/mentors/:id" element={<main><MentorProfile /></main>} />
          <Route path="/lecture" element={<main><ProtectedRoute><Lecture /></ProtectedRoute></main>} />
          <Route path="/login" element={<main><Login /></main>} />
          <Route path="/register" element={<main><Register /></main>} />
          <Route path="*" element={<main><NotFound /></main>} />
        </Route>
      </Routes>
    </>
  );
}
