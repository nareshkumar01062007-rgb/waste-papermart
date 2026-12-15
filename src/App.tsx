import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import About from "./pages/About";
import Materials from "./pages/Materials";
import Prices from "./pages/Prices";
import Services from "./pages/Services";
import Gallery from "./pages/Gallery";
import Contact from "./pages/Contact";
import Pickup from "./pages/Pickup";
import Admin from "./pages/Admin";
import { BusinessProvider } from "./BusinessContext";
import SEO from "./components/SEO";
export default function App() {
  return (
    <BusinessProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="materials" element={<Materials />} />
          <Route path="prices" element={<Prices />} />
          <Route path="services" element={<Services />} />
          <Route path="gallery" element={<Gallery />} />
          <Route path="contact" element={<Contact />} />
          <Route path="pickup" element={<Pickup />} />
          <Route
            path="*"
            element={
              <main className="container section">
                <h1>Page not found</h1>
                <a className="btn btn-primary" href="/">
                  Return home
                </a>
              </main>
            }
          />
        </Route>
        <Route path="admin/*" element={<><SEO path="/admin" /><Admin /></>} />
      </Routes>
    </BusinessProvider>
  );
}
