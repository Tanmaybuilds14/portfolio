import { useEffect, useState } from "react";
import { ContentProvider } from "./content/ContentContext";
import { Admin } from "./admin/Admin";
import { Navbar, Footer } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { Work } from "./sections/Work";
import { OpenSource } from "./sections/OpenSource";
import { About, Experience, Contact } from "./sections/About";

function useIsAdmin() {
  const [admin, setAdmin] = useState(() => window.location.hash === "#admin");

  useEffect(() => {
    const onChange = () => {
      const next = window.location.hash === "#admin";
      setAdmin(next);
      if (next) window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return admin;
}

export default function App() {
  const admin = useIsAdmin();

  return (
    <ContentProvider>
      {admin ? (
        <Admin />
      ) : (
        <div className="min-h-screen bg-paper text-ink">
          <Navbar />
          <main>
            <Hero />
            <Work />
            <OpenSource />
            <About />
            <Experience />
            <Contact />
          </main>
          <Footer />
        </div>
      )}
    </ContentProvider>
  );
}