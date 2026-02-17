// App.jsx (or App.tsx if you use TSX)
import React, { useEffect, useLayoutEffect, useState, Suspense, lazy } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

import Navbar from "./components/common/Navbar";
import Footer from "./components/common/Footer";
import LoadingIcon from "./components/common/LoadingIcon";
import { AdminRoute, ProtectedRoute } from "./RouteGuards";
import { TournamentsProvider } from "./context/TournamentsContext";

const Main = lazy(() => import("./components/sports/main"));
const Login = lazy(() => import("./components/login/login"));
const All = lazy(() => import("./components/sports/allSports"));
const Cricket = lazy(() => import("./components/sports/cricket"));
const Football = lazy(() => import("./components/sports/football"));
const Kabaddi = lazy(() => import("./components/sports/kabaddi"));
const Esport = lazy(() => import("./components/sports/esport"));
const About = lazy(() => import("./components/resources/About"));
const HowItWorks = lazy(() => import("./components/resources/HowItWorks"));
const Faq = lazy(() => import("./components/resources/Faq"));
const Blog = lazy(() => import("./components/resources/Blog"));
const BlogPost = lazy(() => import("./components/resources/BlogPost"));
const Contact = lazy(() => import("./components/resources/Contact"));
const Privacy = lazy(() => import("./components/resources/Privacy"));
const Terms = lazy(() => import("./components/resources/Terms"));
const Cookies = lazy(() => import("./components/resources/Cookies"));

const TournamentDetails = lazy(() => import("./components/detail/detail"));
const OrganizerDashboard = lazy(() => import("./components/dashboard/OrganizerDashboard"));

const OrganizerTournamentTeams = lazy(() =>
  import("./components/dashboard/OrganizerTournamentTeams")
);
const AdminDashboard = lazy(() => import("./components/admin/AdminDashboard"));
const AdminBlogView = lazy(() => import("./components/admin/AdminBlogView"));
const NotFound = lazy(() => import("./components/common/NotFound"));

/** ✅ Smooth route transition wrapper (no changes needed in page components) */
function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      style={{ willChange: "transform, opacity" }}
    >
      {children}
    </motion.div>
  );
}

/** ✅ Smooth scroll-to-top on navigation (keeps website feeling “premium”) */
function AppRoutes({ handleLogin, isLoggedIn, handleLogout }) {
  const location = useLocation();

  useLayoutEffect(() => {
    // Always land at the very top on route change
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <>
      <Navbar isLoggedIn={isLoggedIn} handleLogout={handleLogout} />

      <Suspense
        fallback={
          <div className="min-h-[60vh] flex items-center justify-center">
            <LoadingIcon />
          </div>
        }
      >
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route
              path="/"
              element={
                <PageTransition>
                  <Main />
                </PageTransition>
              }
            />
          <Route
            path="/login"
            element={
              <PageTransition>
                <Login onLogin={handleLogin} />
              </PageTransition>
            }
          />
          <Route
            path="/tournament/:id/:slug"
            element={
              <PageTransition>
                <TournamentDetails />
              </PageTransition>
            }
          />
          <Route
            path="/tournament/:id"
            element={
              <PageTransition>
                <TournamentDetails />
              </PageTransition>
            }
          />

          <Route
            path="/allSports"
            element={
              <PageTransition>
                <All />
              </PageTransition>
            }
          />
          <Route
            path="/cricket"
            element={
              <PageTransition>
                <Cricket />
              </PageTransition>
            }
          />
          <Route
            path="/football"
            element={
              <PageTransition>
                <Football />
              </PageTransition>
            }
          />
          <Route
            path="/kabaddi"
            element={
              <PageTransition>
                <Kabaddi />
              </PageTransition>
            }
          />
          <Route
            path="/esport"
            element={
              <PageTransition>
                <Esport />
              </PageTransition>
            }
          />
          <Route
            path="/about"
            element={
              <PageTransition>
                <About />
              </PageTransition>
            }
          />
          <Route
            path="/how-it-works"
            element={
              <PageTransition>
                <HowItWorks />
              </PageTransition>
            }
          />
          <Route
            path="/faq"
            element={
              <PageTransition>
                <Faq />
              </PageTransition>
            }
          />
          <Route
            path="/blog"
            element={
              <PageTransition>
                <Blog />
              </PageTransition>
            }
          />
          <Route
            path="/blog/:slug"
            element={
              <PageTransition>
                <BlogPost />
              </PageTransition>
            }
          />
          <Route
            path="/contact"
            element={
              <PageTransition>
                <Contact />
              </PageTransition>
            }
          />
          <Route
            path="/privacy"
            element={
              <PageTransition>
                <Privacy />
              </PageTransition>
            }
          />
          <Route
            path="/terms"
            element={
              <PageTransition>
                <Terms />
              </PageTransition>
            }
          />
          <Route
            path="/cookies"
            element={
              <PageTransition>
                <Cookies />
              </PageTransition>
            }
          />

          <Route
            path="/dashboard"
            element={
              <PageTransition>
                <ProtectedRoute>
                  <OrganizerDashboard />
                </ProtectedRoute>
              </PageTransition>
            }
          />

          <Route
            path="/admin"
            element={
              <PageTransition>
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              </PageTransition>
            }
          />
          <Route
            path="/admin/blogs/:id"
            element={
              <PageTransition>
                <AdminRoute>
                  <AdminBlogView />
                </AdminRoute>
              </PageTransition>
            }
          />

          <Route
            path="/dashboard/tournament/:id/teams"
            element={
              <PageTransition>
                <ProtectedRoute>
                  <OrganizerTournamentTeams />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="*"
            element={
              <PageTransition>
                <NotFound />
              </PageTransition>
            }
          />
        </Routes>
        </AnimatePresence>
      </Suspense>

      <Footer />
    </>
  );
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));

  const handleLogin = () => setIsLoggedIn(true);
  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
  };

  return (
    <TournamentsProvider>
      <Router>
        <div className="App">
          <AppRoutes
            handleLogin={handleLogin}
            isLoggedIn={isLoggedIn}
            handleLogout={handleLogout}
          />
        </div>
      </Router>
    </TournamentsProvider>
  );
}

export default App;
