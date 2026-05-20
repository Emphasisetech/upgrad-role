import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';

// Custom hook for scroll reveal animation
function useScrollReveal() {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) {
      observer.observe(ref.current);
    }
    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, []);

  return { ref, className: `reveal ${isVisible ? 'visible' : ''}` };
}

export default function Landing() {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  // Handle navbar scroll and active section
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 60);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const sections = document.querySelectorAll('section[id]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { threshold: 0.4 }
    );

    sections.forEach((s) => observer.observe(s));
    return () => sections.forEach((s) => observer.unobserve(s));
  }, []);

  // Jobs carousel auto-scroll logic
  const carouselRef = useRef(null);
  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    let scrollDir = 1;
    let autoScroll = setInterval(() => {
      carousel.scrollLeft += 1 * scrollDir;
      if (carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 5)
        scrollDir = -1;
      if (carousel.scrollLeft <= 0) scrollDir = 1;
    }, 20);

    const handleMouseEnter = () => clearInterval(autoScroll);
    const handleMouseLeave = () => {
      autoScroll = setInterval(() => {
        carousel.scrollLeft += 1 * scrollDir;
        if (
          carousel.scrollLeft + carousel.clientWidth >=
          carousel.scrollWidth - 5
        )
          scrollDir = -1;
        if (carousel.scrollLeft <= 0) scrollDir = 1;
      }, 20);
    };

    carousel.addEventListener('mouseenter', handleMouseEnter);
    carousel.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      clearInterval(autoScroll);
      carousel.removeEventListener('mouseenter', handleMouseEnter);
      carousel.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      {/* NAVBAR */}
      <header className={`navbar ${scrolled ? 'scrolled' : ''}`} id="navbar">
        <nav className="nav-container">
          <div className="logo">
            <span className="logo-next">Ne</span>
            <span className="logo-x">x</span>
            <span className="logo-next">tRole.</span>
            <span className="logo-app">App</span>
          </div>
          <ul className={`nav-links ${menuOpen ? 'open' : ''}`} id="nav-links">
            <li>
              <a
                href="#home"
                className={`nav-link ${activeSection === 'home' ? 'active' : ''}`}
                onClick={closeMenu}
              >
                Home
              </a>
            </li>
            <li>
              <a
                href="#about"
                className={`nav-link ${activeSection === 'about' ? 'active' : ''}`}
                onClick={closeMenu}
              >
                About Us
              </a>
            </li>
            <li>
              <a
                href="#features"
                className={`nav-link ${activeSection === 'features' ? 'active' : ''}`}
                onClick={closeMenu}
              >
                Features
              </a>
            </li>
            <li>
              <a
                href="#jobs"
                className={`nav-link ${activeSection === 'jobs' ? 'active' : ''}`}
                onClick={closeMenu}
              >
                Jobs
              </a>
            </li>
            <li>
              <a
                href="#pricing"
                className={`nav-link ${activeSection === 'pricing' ? 'active' : ''}`}
                onClick={closeMenu}
              >
                Pricing
              </a>
            </li>
          </ul>

          <Link to={user ? '/dashboard' : '/login'} className="btn-dashboard">
            {user ? 'Open Dashboard' : 'Login to Dashboard'} <span>↗</span>
          </Link>

          <button
            className={`hamburger ${menuOpen ? 'open' : ''}`}
            id="hamburger"
            aria-label="Toggle menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </nav>
      </header>

      {/* HERO SECTION */}
      <section className="hero" id="home">
        <div className="hero-bg-orb orb1"></div>
        <div className="hero-bg-orb orb2"></div>
        <div className="hero-content">
          <div className="social-proof">
            <div className="avatars">
              <div className="avatar av1"></div>
              <div className="avatar av2"></div>
              <div className="avatar av3"></div>
            </div>
            <span className="social-text">1k+ Digital Profiles Created</span>
          </div>
          <h1 className="hero-title">
            We Don't Just Give You A Job.
            <br />
            We Guide You To Your <span className="highlight">Best NextRole!</span>
          </h1>
          <div className="hero-underline"></div>
          <p className="hero-sub">
            NextRole App Transforms Your Resume Into A Digital Profile, Tailors It
            For Every Role, Matches You With The Right Opportunities, And Prepares
            You To Ace Interviews — All In One Powerful Platform.
          </p>
          <div className="hero-ctas">
            <a href="#" className="btn-primary">
              Upload Resume ↗
            </a>
            <a href="#" className="btn-secondary">
              Start AI Interview ↗
            </a>
          </div>
        </div>
        <div className="hero-scroll-indicator">
          <div className="scroll-arrow"></div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="about" id="about">
        <div className="section-container about-grid">
          <div className="about-images">
            <div className="img-circle img-c1">
              <img
                src="https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop&crop=face"
                alt="Professional 1"
              />
            </div>
            <div className="img-circle img-c2">
              <img
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&crop=face"
                alt="Professional 2"
              />
            </div>
            <div className="img-circle img-c3">
              <img
                src="https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=200&h=200&fit=crop&crop=face"
                alt="Professional 3"
              />
            </div>
            <div className="img-circle img-c4">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face"
                alt="Professional 4"
              />
            </div>
            <div className="contact-badge">
              <div className="phone-icon">📞</div>
              <div>
                <div>+91 70878 08262</div>
                <div>+91 628 399 1749</div>
              </div>
            </div>
          </div>
          <div className="about-text">
            <p className="section-label">About Us</p>
            <h2 className="section-title">India's Most Trusted Hiring Platform</h2>
            <p className="about-desc">
              At NextRole App, we're redefining the way professionals showcase
              their careers. NextRole App transforms traditional resumes into
              visually compelling, AI-powered digital profiles – making it easier
              than ever to present your skills, experience, and achievements in a
              modern, shareable format.
            </p>
            <p className="about-desc">
              Our platform empowers job seekers and professionals to stand out in a
              competitive market by turning static documents into dynamic personal
              brands. Whether you're applying for your next opportunity or
              building a strong online presence, NextRole App helps you tell your
              story – clearly, confidently, and creatively.
            </p>
            <p className="about-desc">
              Driven by innovation in artificial intelligence and product
              development, we're on a mission to bring smarter, faster, and more
              human-centered tools to the future of work.
            </p>
          </div>
        </div>

        <div className="contact-section">
          <h2 className="section-title center">Contact Us</h2>
          <div className="contact-grid">
            <ContactCard icon="📧" title="Email Us" text="support@nextrole.app" />
            <ContactCard icon="📞" title="Call Us" text="+91 70878 08262" />
            <ContactCard icon="📍" title="Location" text="Mohali, Punjab, India" />
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="features" id="features">
        <div className="section-container">
          <div className="features-header">
            <p className="section-label">Features</p>
            <h2 className="section-title">
              Everything You Need To Land
              <br />
              Your Dream Job
            </h2>
          </div>
          <div className="features-grid">
            <FeatureCard
              icon="🎯"
              title="AI Digital Profile"
              desc="Transform your resume into a stunning digital profile that stands out to recruiters and hiring managers."
            />
            <FeatureCard
              icon="🤖"
              title="AI Job Matching"
              desc="Our AI analyzes your skills and experience to match you with the most relevant job opportunities."
              featured={true}
            />
            <FeatureCard
              icon="🎤"
              title="AI Mock Interviews"
              desc="Practice with AI-powered mock interviews tailored to your target role and get instant feedback."
            />
            <FeatureCard
              icon="📄"
              title="Resume Optimizer"
              desc="Get AI-powered suggestions to optimize your resume for specific job descriptions and ATS systems."
            />
            <FeatureCard
              icon="📊"
              title="Skill Assessments"
              desc="Take skill tests to validate your expertise and showcase verified badges on your digital profile."
            />
            <FeatureCard
              icon="🚀"
              title="Career Insights"
              desc="Get data-driven insights on salary trends, in-demand skills, and career growth opportunities."
            />
          </div>

          {/* Profile Preview Card */}
          <div className="profile-preview">
            <div className="preview-card">
              <div className="preview-header">
                <div className="preview-avatar">KS</div>
                <div>
                  <div className="preview-name">Kevin Shah</div>
                  <div className="preview-role">Frontend Developer</div>
                </div>
                <div className="preview-actions">
                  <span className="preview-btn">More Info ▼</span>
                </div>
              </div>
              <p className="preview-bio">
                Accomplished professional with over 12 years of extensive experience
                in mobile and web development, specializing in iOS development and
                cross-platform applications utilizing Flutter.
              </p>
              <div className="preview-tabs">
                <span className="tab active-tab">Work Experience</span>
                <span className="tab">Education</span>
              </div>
              <div className="preview-job">
                <strong>Frontend Developer @ ABC Company</strong>
                <span className="preview-date">JAN 2013 - PRESENT</span>
              </div>
              <div className="preview-match-badge">
                <span className="match-dot"></span> 95% Job Match
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* JOBS SECTION */}
      <section className="jobs" id="jobs">
        <div className="section-container">
          <div className="jobs-header">
            <h2 className="section-title">Smarter Match For Your NextRole App</h2>
            <p className="jobs-sub">
              Our AI analyzes thousands of job postings to find the perfect
              matches for your skills and career goals.
            </p>
          </div>
          <div className="jobs-carousel" id="jobs-carousel" ref={carouselRef}>
            <JobCard
              avatar="SU"
              bg="#6366f1"
              title="Sr. UI/UX Designer"
              company="Toq minoron PVT Ltd"
              edu="BFA, Graphic D..."
              exp="4–5 Years"
              loc="Mohali"
              salary="5 LPA"
              match="70%"
            />
            <JobCard
              avatar="LR"
              bg="#22c55e"
              title="Lead React Js Developer"
              company="Toq minoron PVT Ltd"
              edu="BFA, Graphic D..."
              exp="4–5 Years"
              loc="Mohali"
              salary="16 LPA"
              match="92%"
            />
            <JobCard
              avatar="PD"
              bg="#f59e0b"
              title="PHP Developer"
              company="Toq minoron PVT Ltd"
              edu="BFA, Graphic D..."
              exp="4–5 Years"
              loc="Mohali"
              salary="6 LPA"
              match="60%"
            />
            <JobCard
              avatar="MS"
              bg="#ef4444"
              title="MERN Stack Developer"
              company="Toq minoron PVT Ltd"
              edu="BFA, Graphic D..."
              exp="4–5 Years"
              loc="Mohali"
              salary="10 LPA"
              match="85%"
            />
          </div>
          <div className="jobs-cta">
            <a href="#" className="btn-primary">
              Browse Jobs ↗
            </a>
          </div>

          <div className="smarter-era">
            <h2 className="era-title">A SMARTER ERA OF CAREER DISCOVERY!</h2>
            <div className="era-grid">
              <EraCard
                icon="🎯"
                title="AI Job Match"
                desc="Sit Back. Let NR AI Match You To Your Next Role!"
                score="99%"
              />
              <EraCard
                icon="💡"
                title="Smart Suggestions"
                desc="Get personalized career advice and job recommendations powered by AI."
              />
              <EraCard
                icon="⚡"
                title="Instant Apply"
                desc="Apply to hundreds of matching roles with one click using your optimized profile."
              />
            </div>
          </div>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section className="pricing" id="pricing">
        <div className="section-container">
          <h2 className="section-title center">Start Free, Scale Smart</h2>
          <p className="pricing-sub">
            Start free and upgrade when you're ready to accelerate your job search
            with our full suite of AI-powered tools.
          </p>
          <div className="pricing-grid">
            {/* Free Plan */}
            <div className="price-card free-card">
              <div className="plan-emoji">⭐</div>
              <h3 className="plan-name">Free Plan</h3>
              <p className="plan-desc">Best for: New users exploring the platform</p>
              <div className="plan-price">
                ₹0<span>/MONTHLY</span>
              </div>
              <ul className="plan-features">
                <li>✅ Create Upto 1 Job Specific Resume</li>
                <li>✅ Download Optimized Resumes</li>
                <li>✅ Practice With 1 Skill Tests (MCQ)</li>
                <li>✅ Take 1 Mock Interviews</li>
                <li>✅ Upload Upto 1 Resumes</li>
              </ul>
              <a href="#" className="btn-plan-free">
                Get Started Free
              </a>
            </div>

            {/* Right column plans */}
            <div className="price-right">
              {/* Weekly */}
              <div className="price-card weekly-card">
                <div className="plan-row">
                  <div>
                    <div className="plan-emoji small">👑</div>
                    <h3 className="plan-name">Weekly Plan</h3>
                    <p className="plan-desc">
                      Flexible weekly access to all premium features
                    </p>
                  </div>
                  <div className="plan-price">
                    ₹10<span>/WEEKLY</span>
                  </div>
                </div>
                <div className="plan-features-grid">
                  <div>✅ AI-Powered Resume & Job Match Insights</div>
                  <div>✅ Create Upto 3 Job Specific Resume</div>
                  <div>✅ Download Optimized Resumes</div>
                  <div>✅ Practice With 3 Skill Tests (MCQ)</div>
                  <div>✅ Take 3 Mock Interviews</div>
                  <div>✅ Upload Upto 3 Resumes</div>
                </div>
              </div>
              {/* Basic */}
              <div className="price-card basic-card">
                <div className="launch-badge">Launch Price</div>
                <div className="plan-row">
                  <div>
                    <div className="plan-emoji small">💡</div>
                    <h3 className="plan-name">Basic Plan</h3>
                    <p className="plan-desc">Best for: Active job seekers</p>
                  </div>
                  <div className="plan-price">
                    ₹149<span>/MONTHLY</span>
                  </div>
                </div>
                <p className="launch-note">
                  These prices are introductory launch prices and may be revised in
                  the future.
                </p>
                <div className="plan-features-grid">
                  <div>✅ AI-Powered Resume & Job Match Insights</div>
                  <div>✅ Create Upto 5 Job Specific Resume</div>
                  <div>✅ Download Optimized Resumes</div>
                  <div>✅ Practice With 5 Skill Tests (MCQ)</div>
                  <div>✅ Take 5 Mock Interviews</div>
                  <div>✅ Upload Upto 7 Resumes</div>
                </div>
              </div>
              {/* Pro */}
              <div className="price-card pro-card">
                <div className="launch-badge">Launch Price</div>
                <div className="plan-row">
                  <div>
                    <div className="plan-emoji small">👑</div>
                    <h3 className="plan-name">Pro Plan</h3>
                    <p className="plan-desc">
                      Best for: Frequent job applicants and professionals
                    </p>
                  </div>
                  <div className="plan-price">
                    ₹299<span>/MONTHLY</span>
                  </div>
                </div>
                <div className="plan-features-grid">
                  <div>✅ Unlimited AI Resume Tailoring</div>
                  <div>✅ Unlimited Job Specific Resumes</div>
                  <div>✅ Priority Job Matching</div>
                  <div>✅ Unlimited Skill Tests (MCQ)</div>
                  <div>✅ Unlimited Mock Interviews</div>
                  <div>✅ Unlimited Resume Uploads</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-brand">
            <div className="logo">
              <span className="logo-next">Ne</span>
              <span className="logo-x">x</span>
              <span className="logo-next">tRole.</span>
              <span className="logo-app">App</span>
            </div>
            <p>
              India's Most Trusted AI-Powered Hiring Platform. Transforming
              careers, one profile at a time.
            </p>
            <div className="social-links">
              <a href="#" className="social-link">
                in
              </a>
              <a href="#" className="social-link">
                tw
              </a>
              <a href="#" className="social-link">
                ig
              </a>
            </div>
          </div>
          <div className="footer-links">
            <div className="footer-col">
              <h4>Platform</h4>
              <a href="#home">Home</a>
              <a href="#features">Features</a>
              <a href="#jobs">Browse Jobs</a>
              <a href="#pricing">Pricing</a>
            </div>
            <div className="footer-col">
              <h4>Company</h4>
              <a href="#about">About Us</a>
              <a href="#">Careers</a>
              <a href="#">Blog</a>
              <a href="#">Press</a>
            </div>
            <div className="footer-col">
              <h4>Support</h4>
              <a href="#">Help Center</a>
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
              <a href="#">Contact Us</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2025 NextRole.App. All rights reserved. Made with ❤️ in India.</p>
        </div>
      </footer>
    </>
  );
}

// Subcomponents
function ContactCard({ icon, title, text }) {
  const { ref, className } = useScrollReveal();
  return (
    <div ref={ref} className={`contact-card ${className}`}>
      <div className="contact-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

function FeatureCard({ icon, title, desc, featured = false }) {
  const { ref, className } = useScrollReveal();
  return (
    <div
      ref={ref}
      className={`feature-card ${featured ? 'featured' : ''} ${className}`}
    >
      <div className="feature-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{desc}</p>
    </div>
  );
}

function JobCard({ avatar, bg, title, company, edu, exp, loc, salary, match }) {
  const { ref, className } = useScrollReveal();
  return (
    <div ref={ref} className={`job-card ${className}`}>
      <div className="job-avatar" style={{ background: bg }}>
        {avatar}
      </div>
      <div className="job-info">
        <div className="job-title">{title}</div>
        <div className="job-company">{company}</div>
        <div className="job-meta-grid">
          <div>
            <span className="meta-label">Education</span>
            <span className="meta-val">{edu}</span>
          </div>
          <div>
            <span className="meta-label">Experience</span>
            <span className="meta-val">{exp}</span>
          </div>
          <div>
            <span className="meta-label">Location</span>
            <span className="meta-val">{loc}</span>
          </div>
          <div>
            <span className="meta-label">Salary</span>
            <span className="meta-val">{salary}</span>
          </div>
          <div>
            <span className="meta-label">Job Type</span>
            <span className="meta-val">Full Time</span>
          </div>
          <div>
            <span className="meta-label">Job Match</span>
            <span className="match-bar">
              <span style={{ width: match }}></span>
            </span>
          </div>
        </div>
      </div>
      <button className="job-link-btn">↗</button>
    </div>
  );
}

function EraCard({ icon, title, desc, score }) {
  const { ref, className } = useScrollReveal();
  return (
    <div ref={ref} className={`era-card ${className}`}>
      <div className="era-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{desc}</p>
      {score && (
        <div className="score-badge">
          NR Resume Score <strong>{score}</strong>
        </div>
      )}
    </div>
  );
}

