import { useState, useEffect, lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Navbar } from './components/Navbar';

import { Hero } from './sections/Hero';
import { About } from './sections/About';
import { Skills } from './sections/Skills';
import { Projects } from './sections/Projects';
import { Journey } from './sections/Journey';
import { LearningLab } from './sections/LearningLab';
import { Blog } from './sections/Blog';
import { Contact } from './sections/Contact';
import { Footer } from './components/Footer';
import { TinuAILauncher } from './components/TinuAI/TinuAILauncher';
import { AuthProvider } from './context/AuthContext';
import { ProtectedAdminRoute } from './components/Auth/ProtectedAdminRoute';

const GalleryPage = lazy(() =>
  import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage }))
);
const GalleryPostPage = lazy(() =>
  import('./pages/GalleryPostPage').then((m) => ({ default: m.GalleryPostPage }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const ProjectModal = lazy(() =>
  import('./components/ProjectModal').then((m) => ({ default: m.ProjectModal }))
);
const ResumeModal = lazy(() =>
  import('./components/ResumeModal').then((m) => ({ default: m.ResumeModal }))
);
const TinuAIChatModal = lazy(() =>
  import('./components/TinuAI/TinuAIChatModal').then((m) => ({
    default: m.TinuAIChatModal,
  }))
);

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace('#', '');
      const tryScroll = () => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return true;
        }
        return false;
      };
      if (!tryScroll()) {
        const timer = setTimeout(tryScroll, 120);
        return () => clearTimeout(timer);
      }
      return undefined;
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
    return undefined;
  }, [pathname, hash]);

  return null;
}

function HomePage({ onOpenResume, onSelectProject }) {
  return (
    <main className="relative">
      <Hero
        onExploreWork={() => {
          const el = document.getElementById('projects');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenResume={onOpenResume}
      />
      <About onOpenResume={onOpenResume} />
      <Skills />
      <Projects onSelectProject={onSelectProject} />
      <Journey />
      <LearningLab />
      <Blog />
      <Contact onOpenResume={onOpenResume} />
    </main>
  );
}

export function App() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [pendingAiPrompt, setPendingAiPrompt] = useState(null);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      if (windowHeight > 0) {
        setScrollProgress((totalScroll / windowHeight) * 100);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <AuthProvider>
      <div className="relative min-h-screen bg-[#030712] text-slate-100 selection:bg-cyan-400 selection:text-black">
      {/* Scroll Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-[3px] bg-slate-900 z-50">
        <div
          className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-teal-300 shadow-[0_0_12px_#00f0ff] transition-all duration-75"
          style={{ width: `${scrollProgress}%` }}
        ></div>
      </div>


      {/* Sticky Header Navbar */}
      <ScrollManager />
      <Navbar onOpenResume={() => setResumeOpen(true)} />

      {/* Page Routes */}
      <Suspense fallback={<div className="min-h-screen bg-[#030712]" />}>
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                onOpenResume={() => setResumeOpen(true)}
                onSelectProject={(project) => setSelectedProject(project)}
              />
            }
          />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/gallery/:slug" element={<GalleryPostPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedAdminRoute>
                <AdminDashboardPage />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="*"
            element={
              <HomePage
                onOpenResume={() => setResumeOpen(true)}
                onSelectProject={(project) => setSelectedProject(project)}
              />
            }
          />
        </Routes>
      </Suspense>

      {/* Footer */}
      <Footer />

      {/* Project Detail Modal (Section 6) */}
      <Suspense fallback={null}>
        <AnimatePresence>
          {selectedProject && (
            <ProjectModal
              project={selectedProject}
              onClose={() => setSelectedProject(null)}
            />
          )}
        </AnimatePresence>
      </Suspense>

      {/* Resume Modal (Section 11) */}
      <Suspense fallback={null}>
        <AnimatePresence>
          {resumeOpen && (
            <ResumeModal onClose={() => setResumeOpen(false)} />
          )}
        </AnimatePresence>
      </Suspense>

      {/* Tinu AI Standalone Assistant (hidden on admin routes) */}
      {!isAdminRoute && (
        <>
          <TinuAILauncher
            isOpen={aiChatOpen}
            isModalOpen={Boolean(selectedProject || resumeOpen)}
            isThinking={isAiThinking}
            onToggle={() => setAiChatOpen((prev) => !prev)}
            onAskPrompt={(prompt) => {
              setPendingAiPrompt(prompt);
              setAiChatOpen(true);
            }}
          />
          <Suspense fallback={null}>
            <TinuAIChatModal
              isOpen={aiChatOpen}
              onClose={() => setAiChatOpen(false)}
              onOpenResume={() => setResumeOpen(true)}
              onSelectProject={(project) => setSelectedProject(project)}
              onThinkingChange={(thinking) => setIsAiThinking(thinking)}
              pendingPrompt={pendingAiPrompt}
              onConsumePendingPrompt={() => setPendingAiPrompt(null)}
            />
          </Suspense>
        </>
      )}
      </div>
    </AuthProvider>
  );
}

export default App;
