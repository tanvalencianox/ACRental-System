import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Home.css";

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLogoutPopup, setShowLogoutPopup] = useState(false);
  const navigate = useNavigate();

  // ⭐ Confirm Logout
  const confirmLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
    window.location.href = "/login";
  };

  return (
    <>
      <header className="main-header">
        <div className="container">
          <h1 className="logo">
            <span className="logo-drive">Drive</span>
            <span className="logo-easy">Easy</span>
          </h1>

          <nav className="main-nav">
            <ul>
              <li><Link to="/" className="active">Home</Link></li>
              <li><Link to="/cars">Cars</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/about">About</Link></li>

              {/* ⭐ Logout Button */}
              <li>
                <button className="logout-btn" onClick={() => setShowLogoutPopup(true)}>
                  Logout
                </button>
              </li>
            </ul>
          </nav>

          <button
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav className="mobile-nav">
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/cars">Cars</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/about">About</Link></li>

              <li>
                <button className="logout-btn" onClick={() => setShowLogoutPopup(true)}>
                  Logout
                </button>
              </li>
            </ul>
          </nav>
        )}
      </header>

      {/* ⭐ Logout Confirmation Popup (UPDATED DESIGN) */}
      {showLogoutPopup && (
        <div className="logout-overlay">
          <div className="logout-modal">
            <h2 className="logout-title">Confirm Logout</h2>

            <p className="logout-message">
              Are you sure you want to logout?
            </p>

            <div className="logout-buttons">
              <button className="logout-yes" onClick={confirmLogout}>
                Yes, Logout
              </button>

              <button
                className="logout-cancel"
                onClick={() => setShowLogoutPopup(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const Hero = () => {
  const [text, setText] = useState("");
  const fullText = "Rent. Ride. Relax.";
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);

    let i = 0;
    const typeWriter = () => {
      if (i < fullText.length) {
        setText(fullText.substring(0, i + 1));
        i++;
        setTimeout(typeWriter, 100);
      }
    };

    typeWriter();
  }, []);

  return (
    <section 
      className={`hero ${isVisible ? "visible" : ""}`}
      style={{
        backgroundImage: `url("https://images.unsplash.com/photo-1502877338535-766e1452684a?q=80&w=2070")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed"
      }}
    >
      <div className="hero-overlay"></div>

      <div className="hero-content">
        <h2 className="hero-title">
          {text}
          <span className="cursor">|</span>
        </h2>
        <p className="hero-description">
          DriveEasy offers a fast, affordable, and hassle-free car rental experience.
        </p>
      </div>
    </section>
  );
};

const Introduction = () => (
  <section className="intro-section">
    <div className="intro-content">
      <h2>Welcome to DriveEasy</h2>
      <p>
        DriveEasy is your trusted car rental partner designed to make every journey smooth and effortless.
        Whether you're a tourist, a business traveler, or a local resident needing reliable transportation,
        we provide high-quality vehicles at competitive prices.
      </p>

      <p>
        Our platform allows you to explore, book, and manage your rentals with just a few clicks — anytime, anywhere.
      </p>

      <Link to="/cars" className="intro-btn">
        Explore Cars
      </Link>
    </div>

    <div className="intro-image">
      <img 
        src="https://images.unsplash.com/photo-1493238792000-8113da705763?q=80&w=2070"
        alt="Car Introduction"
      />
    </div>
  </section>
);

const Footer = () => (
  <footer className="footer">
    <p>© 2024 DriveEasy</p>
  </footer>
);

const Home = () => {
  return (
    <div className="home-page">
      <Header />

      <main>
        <Hero />
        <Introduction />
      </main>

      <Footer />
    </div>
  );
};

export default Home;
