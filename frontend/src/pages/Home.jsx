
import { Link } from "react-router-dom";

import {
  FaCity,
  FaRoad,
  FaLightbulb,
  FaTrash,
  FaWater,
  FaArrowRight,
  FaShieldAlt
} from "react-icons/fa";

import "../App.css";

function Home() {
  return (
    <div className="app">

      {/* Navigation */}
      <nav className="navbar">
        <h2>
          <FaCity /> CivicInfra AI
        </h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>

          <Link to="/login">Login</Link>

          <Link to="/register" className="nav-button">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero" id="home">

        <div className="hero-content">

          <span className="tagline">
            SMART CITY • SMART SOLUTIONS
          </span>

          <h1>
            Building Better Cities
            <span> With AI</span>
          </h1>

          <p>
            Report public infrastructure problems,
            track repairs and help create safer,
            cleaner and smarter communities.
          </p>

          <div className="hero-buttons">

            <Link to="/register" className="primary-btn">
              Report an Issue <FaArrowRight />
            </Link>

            <a href="#features" className="secondary-btn">
              Explore Features
            </a>

          </div>
        </div>

        <div className="hero-icon">
          <FaCity />
          <FaShieldAlt />
        </div>

      </section>

      {/* Features Section */}
      <section className="features" id="features">

        <h2>Infrastructure Issues We Address</h2>

        <p>
          Help improve the infrastructure around you.
        </p>

        <div className="feature-grid">

          <div className="feature-card">
            <FaRoad />
            <h3>Road Damage</h3>
            <p>
              Report potholes and damaged roads.
            </p>
          </div>

          <div className="feature-card">
            <FaWater />
            <h3>Drainage Issues</h3>
            <p>
              Report blocked drainage systems.
            </p>
          </div>

          <div className="feature-card">
            <FaTrash />
            <h3>Waste Management</h3>
            <p>
              Report garbage and sanitation problems.
            </p>
          </div>

          <div className="feature-card">
            <FaLightbulb />
            <h3>Streetlights</h3>
            <p>
              Report non-functional streetlights.
            </p>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer>
        <h3>CivicInfra AI</h3>

        <p>Smart Reports. Better Infrastructure.</p>

        <p>
          © 2026 CivicInfra AI. All rights reserved.
        </p>
      </footer>

    </div>
  );
}

export default Home;
