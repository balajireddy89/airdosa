'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowRight, 
  Clock, 
  Zap, 
  DollarSign, 
  Layers, 
  Shield, 
  Navigation, 
  Check, 
  X, 
  CheckCircle2, 
  Twitter, 
  Github, 
  Instagram 
} from 'lucide-react';

const gheeStages = ["Nano-dose", "Golden", "Hyper-Flooded"];

export default function Home() {
  // Navigation & Scroll states
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Simulator configurations
  const [selectedDosa, setSelectedDosa] = useState("Masala Matrix");
  const [selectedDosaDesc, setSelectedDosaDesc] = useState("Spiced potato core, red garlic chutney");
  const [crispyValue, setCrispyValue] = useState(75);
  const [gheeValue, setGheeValue] = useState(2); // 1 = Nano-dose, 2 = Golden, 3 = Hyper-Flooded
  const [simulatorRunning, setSimulatorRunning] = useState(false);

  // Simulator telemetry output states
  const [statusVal, setStatusVal] = useState("STANDBY");
  const [statusColor, setStatusColor] = useState("var(--accent-gold)");
  const [altitudeVal, setAltitudeVal] = useState("0 FT");
  const [velocityVal, setVelocityVal] = useState("0 KM/H");
  const [tempVal, setTempVal] = useState("72.0°C");

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("Order Successful");
  const [modalText, setModalText] = useState("");

  // Refs for audio synth
  const audioCtxRef = useRef(null);
  const droneOsc1Ref = useRef(null);
  const droneOsc2Ref = useRef(null);
  const droneFilterRef = useRef(null);
  const droneGainNodeRef = useRef(null);

  // Refs for flight map animations
  const flightPathActiveRef = useRef(null);
  const hudDroneRef = useRef(null);
  const [pathLength, setPathLength] = useState(0);

  // Initialize scroll listener
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Initialize IntersectionObserver for scroll reveal animations
  useEffect(() => {
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px"
    });

    revealElements.forEach(el => revealObserver.observe(el));

    return () => {
      revealObserver.disconnect();
    };
  }, []);

  // Initialize flight path active line dash specs
  useEffect(() => {
    if (flightPathActiveRef.current) {
      const len = flightPathActiveRef.current.getTotalLength();
      setPathLength(len);
      flightPathActiveRef.current.style.strokeDasharray = len;
      flightPathActiveRef.current.style.strokeDashoffset = len;
    }
  }, []);

  // Web Audio Synthesizer Logic
  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
  };

  const playClick = () => {
    try {
      initAudio();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch (e) {
      console.log("Audio not supported or blocked: ", e);
    }
  };

  const startDroneHum = () => {
    try {
      initAudio();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      stopDroneHum();

      droneGainNodeRef.current = ctx.createGain();
      droneFilterRef.current = ctx.createBiquadFilter();
      droneOsc1Ref.current = ctx.createOscillator();
      droneOsc2Ref.current = ctx.createOscillator();

      droneOsc1Ref.current.type = 'sawtooth';
      droneOsc1Ref.current.frequency.setValueAtTime(60, ctx.currentTime); // Low engine pitch
      
      droneOsc2Ref.current.type = 'sawtooth';
      droneOsc2Ref.current.frequency.setValueAtTime(120, ctx.currentTime); // Harmonic pitch

      droneFilterRef.current.type = 'lowpass';
      droneFilterRef.current.frequency.setValueAtTime(160, ctx.currentTime); // Low muffling

      droneGainNodeRef.current.gain.setValueAtTime(0.001, ctx.currentTime);
      // Fade in
      droneGainNodeRef.current.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 1.2);

      droneOsc1Ref.current.connect(droneFilterRef.current);
      droneOsc2Ref.current.connect(droneFilterRef.current);
      droneFilterRef.current.connect(droneGainNodeRef.current);
      droneGainNodeRef.current.connect(ctx.destination);

      droneOsc1Ref.current.start();
      droneOsc2Ref.current.start();
    } catch (e) {
      console.log("Error starting drone hum: ", e);
    }
  };

  const adjustDronePitch = (pitchRatio) => {
    if (!droneOsc1Ref.current || !droneOsc2Ref.current || !droneFilterRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      const t = ctx.currentTime;
      droneOsc1Ref.current.frequency.linearRampToValueAtTime(60 * pitchRatio, t + 0.1);
      droneOsc2Ref.current.frequency.linearRampToValueAtTime(120 * pitchRatio, t + 0.1);
      droneFilterRef.current.frequency.linearRampToValueAtTime(160 + (pitchRatio * 150), t + 0.1);
    } catch (e) {}
  };

  const stopDroneHum = () => {
    if (droneGainNodeRef.current) {
      try {
        const ctx = audioCtxRef.current;
        const t = ctx.currentTime;
        droneGainNodeRef.current.gain.linearRampToValueAtTime(0.001, t + 0.6);
        const o1 = droneOsc1Ref.current;
        const o2 = droneOsc2Ref.current;
        setTimeout(() => {
          try {
            if (o1) o1.stop();
            if (o2) o2.stop();
          } catch(err) {}
        }, 650);
      } catch(e) {}
      droneGainNodeRef.current = null;
      droneOsc1Ref.current = null;
      droneOsc2Ref.current = null;
      droneFilterRef.current = null;
    }
  };

  const playRadarBeep = () => {
    try {
      initAudio();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1100, ctx.currentTime);

      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch (e) {}
  };

  const playSuccessChime = () => {
    try {
      initAudio();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5 - E5 - G5 - C6
      
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        
        gain.gain.setValueAtTime(0, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.08, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.3);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.45);
      });
    } catch (e) {}
  };

  // Launch Button Action Handler
  const handleLaunchSequence = () => {
    if (simulatorRunning) return;
    setSimulatorRunning(true);
    
    startDroneHum();
    playRadarBeep();

    if (hudDroneRef.current) {
      hudDroneRef.current.style.opacity = 1;
    }
    
    setStatusVal("LAUNCHING");
    setStatusColor("var(--accent-orange)");
    
    let progress = 0;
    const radarInterval = setInterval(() => {
      if (progress < 0.9) {
        playRadarBeep();
      }
    }, 1400);

    let startTime = null;
    const duration = 6500; // 6.5 seconds flight simulation

    const animateFlight = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      progress = Math.min(elapsed / duration, 1);

      // Update active flight path offset
      if (flightPathActiveRef.current) {
        flightPathActiveRef.current.style.strokeDashoffset = pathLength - (progress * pathLength);
      }

      // Position the drone group along the SVG path
      let point = { x: 30, y: 170 };
      if (flightPathActiveRef.current) {
        point = flightPathActiveRef.current.getPointAtLength(progress * pathLength);
      }
      if (hudDroneRef.current) {
        hudDroneRef.current.style.transform = `translate(${point.x}px, ${point.y}px)`;
      }

      // Calculate mock telemetry values based on stage
      let altitude = 0;
      let velocity = 0;
      let temperature = 72.4;

      if (progress < 0.15) {
        // Takeoff
        setStatusVal("TAKEOFF");
        setStatusColor("var(--accent-gold)");
        const stageRatio = progress / 0.15;
        altitude = Math.round(stageRatio * 120);
        velocity = Math.round(stageRatio * 85);
        adjustDronePitch(1.0 + stageRatio * 0.4);
      } else if (progress >= 0.15 && progress < 0.85) {
        // Cruising
        setStatusVal("CRUISING");
        setStatusColor("var(--accent-teal)");
        altitude = 120 + Math.round(Math.sin(progress * 10) * 4); // slight drift
        
        // Speed variation
        const cruiseRatio = (progress - 0.15) / 0.7;
        velocity = Math.round(85 + Math.sin(cruiseRatio * Math.PI) * 35);
        adjustDronePitch(1.4 + Math.sin(cruiseRatio * Math.PI) * 0.25);
      } else if (progress >= 0.85 && progress < 1) {
        // Descending
        setStatusVal("DESCENDING");
        setStatusColor("var(--accent-gold)");
        const stageRatio = (progress - 0.85) / 0.15;
        altitude = Math.round((1 - stageRatio) * 120);
        velocity = Math.round((1 - stageRatio) * 120);
        adjustDronePitch(1.4 - stageRatio * 0.6);
      }

      // Add temperature containment fluctuations
      temperature = (72.4 + Math.sin(progress * 30) * 0.3).toFixed(1);

      setAltitudeVal(altitude + " FT");
      setVelocityVal(velocity + " KM/H");
      setTempVal(temperature + "°C");

      if (progress < 1) {
        requestAnimationFrame(animateFlight);
      } else {
        // Flight Complete
        clearInterval(radarInterval);
        stopDroneHum();
        playSuccessChime();
        
        setStatusVal("ARRIVED");
        setStatusColor("var(--accent-neon)");
        setAltitudeVal("0 FT");
        setVelocityVal("0 KM/H");
        
        // Trigger congratulations modal
        setTimeout(() => {
          const crispText = crispyValue + "% crispy texture";
          const gheeText = gheeStages[gheeValue - 1] + " ghee flow";
          
          setModalTitle("Dosa Dispatched!");
          setModalText(`Your customized <strong>${selectedDosa}</strong> (${selectedDosaDesc}) baked to a perfect <strong>${crispText}</strong> and infused with <strong>${gheeText}</strong> has been dropped on your windowsill by Drone Air-7! <br><br>Enjoy it piping hot! 🛸🥞🔥`);
          setModalOpen(true);
          
          setSimulatorRunning(false);
        }, 600);
      }
    };

    requestAnimationFrame(animateFlight);
  };

  // Pricing Plan trigger handler
  const handleSelectPlan = (planName) => {
    playClick();
    setModalTitle("Subscription Request");
    setModalText(`A request to allocate flight corridor bandwidth for the <strong>${planName}</strong> plan has been logged. Our air traffic officers will contact you to establish your window landing coordinates.`);
    setModalOpen(true);
  };

  // Newsletter form submission handler
  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    alert('Subscribed to corridor alerts!');
    e.target.reset();
  };

  const dosas = [
    { name: "Masala Matrix", desc: "Spiced potato core, red garlic chutney", shortDesc: "Spiced potato, garlic chutney" },
    { name: "Gunpowder Glitch", desc: "Fiery podi spice, dual-pour ghee", shortDesc: "Fiery podi, high ghee flow" },
    { name: "Paneer Overdrive", desc: "Shredded paneer, green chilies, cilantro", shortDesc: "Spiced paneer, fresh herbs" },
    { name: "Cheese Quantum", desc: "Melted mozzarella, sharp cheddar blend", shortDesc: "Double cheese fusion" }
  ];

  return (
    <>
      {/* Ambient Glow Background Blobs */}
      <div className="glow-blob glow-1"></div>
      <div className="glow-blob glow-2"></div>
      <div className="glow-blob glow-3"></div>

      {/* Header Navigation */}
      <header id="header" className={isScrolled ? 'scrolled' : ''}>
        <div className="container header-container">
          <a href="#" className="logo">
            <svg viewBox="0 0 24 24">
              <path d="M4.5 16.5c-1.5 0-2.5-1-2.5-2.5 0-2.5 4.5-8 4.5-8S11 11.5 11 14c0 1.5-1 2.5-2.5 2.5S6 15.5 6 14.5c0-.5.5-1 .5-1" />
              <path d="M19.5 16.5c-1.5 0-2.5-1-2.5-2.5 0-2.5 4.5-8 4.5-8s4.5 5.5 4.5 8c0 1.5-1 2.5-2.5 2.5S21 15.5 21 14.5c0-.5.5-1 .5-1" />
              <path d="M2 8h20M12 4v16M8 8l4-4 4 4" />
            </svg>
            AirDosa
          </a>
          
          <nav className={`nav-links ${isMenuOpen ? 'open' : ''}`} id="navLinks">
            <a href="#features" className="nav-link" onClick={() => setIsMenuOpen(false)}>Features</a>
            <a href="#simulator" className="nav-link" onClick={() => setIsMenuOpen(false)}>Flight Deck</a>
            <a href="#pricing" className="nav-link" onClick={() => setIsMenuOpen(false)}>Pricing</a>
            <a href="#simulator" className="header-cta" onClick={() => setIsMenuOpen(false)}>Track Drone</a>
          </nav>

          <button 
            className={`menu-toggle ${isMenuOpen ? 'open' : ''}`} 
            id="menuToggle" 
            aria-label="Toggle Menu"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </header>

      {/* Floating Order Button */}
      <a href="#simulator" className="floating-order-btn" id="floatingOrderBtn" onClick={playClick}>
        <ArrowRight strokeWidth={2.5} />
        Order Now
      </a>

      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="reveal">
            <div className="hero-badge">
              <div className="pulse-dot"></div>
              Drone Telemetry Connected
            </div>
            <h1 className="hero-title">
              Crispy <span className="gold-text">Dosas</span>.<br />
              Autonomous <span className="teal-text">Skies</span>.
            </h1>
            <p className="hero-tagline">
              AirDosa merges hypersonic drone flight paths with proprietary thermal lockdown tech. Get freshly cooked, sizzling, golden-brown dosas dropped straight onto your windowsill or balcony in under 5 minutes. No traffic delays, no soggy containers—just aerospace-grade breakfast.
            </p>
            <div className="hero-actions">
              <a href="#simulator" className="btn-main">
                Launch Order
                <ArrowRight strokeWidth={2.5} />
              </a>
              <a href="#features" className="btn-outline">
                Discover Tech
                <Clock strokeWidth={2} />
              </a>
            </div>
          </div>
          
          <div className="hero-media-wrapper reveal" style={{ transitionDelay: '0.1s' }}>
            {/* Glowing Ambient Badges over Image */}
            <div className="hud-tag hud-tag-1">
              <div className="hud-icon">
                <Zap size={20} strokeWidth={2.5} fill="none" />
              </div>
              <div className="hud-info">
                <span className="hud-label">Delivery speed</span>
                <span className="hud-val">Mach 0.15</span>
              </div>
            </div>

            <div className="hud-tag hud-tag-2">
              <div className="hud-icon">
                <DollarSign size={20} strokeWidth={2.5} fill="none" />
              </div>
              <div className="hud-info">
                <span className="hud-label">Thermal Containment</span>
                <span className="hud-val">72.4°C [CRISPY]</span>
              </div>
            </div>

            <div className="hero-image-card">
              <img src="/assets/drone_delivery.png" alt="AirDosa High Tech Delivery Drone" />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section" id="features">
        <div className="container">
          <div className="section-header reveal">
            <span className="section-tag">Engineering Specifications</span>
            <h2 className="section-title">Hyper-Engineered <span>Breakfast</span></h2>
            <p className="section-subtitle">We didn't just build a delivery system. We built a low-altitude autonomous flight grid dedicated to preserving the structural integrity of crispy dosas.</p>
          </div>

          <div className="features-grid">
            {/* Feature Card 1 */}
            <div className="feature-card reveal" style={{ transitionDelay: '0s' }}>
              <div className="feature-icon">
                <Layers strokeWidth={2} />
              </div>
              <h3 className="feature-title">Neural Route Navigation</h3>
              <p className="feature-desc">Powered by DosaNav AI. Our custom drone fleet dynamically recalculates flight vectors, instantly weaving around skyscraper wind gusts, power lines, and city kites to find the fastest flight path.</p>
            </div>

            {/* Feature Card 2 */}
            <div className="feature-card reveal" style={{ transitionDelay: '0.1s' }}>
              <div className="feature-icon">
                <Shield strokeWidth={2} />
              </div>
              <h3 className="feature-title">CrispyShield™ Capsule</h3>
              <p className="feature-desc">Proprietary active-ventilation aerospace carbon containers release moisture while preserving core heat, preventing sogginess and holding a crispy crunch up to 5,000 meters altitude.</p>
            </div>

            {/* Feature Card 3 */}
            <div className="feature-card reveal" style={{ transitionDelay: '0.2s' }}>
              <div className="feature-icon">
                <Clock strokeWidth={2} />
              </div>
              <h3 className="feature-title">Hangar-Fresh Cooking</h3>
              <p className="feature-desc">Dosas are robotically cooked at local drone bays and loaded directly onto rotors within 8 seconds of finishing. Your dosa finishes baking its golden skin just as it locks into the fuselage.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Simulator Section */}
      <section className="section" id="simulator">
        <div className="container">
          <div className="section-header reveal">
            <span className="section-tag">Flight Command Simulator</span>
            <h2 className="section-title">Launch Pad <span>Control</span></h2>
            <p className="section-subtitle">Tailor your custom batter formula, monitor thermal readings, and simulate an autonomous drone delivery flight sequence in real-time.</p>
          </div>

          <div className="simulator-container reveal">
            <div className="simulator-grid">
              
              {/* Controls Panel */}
              <div className="simulator-controls">
                {/* Step 1: Dosa Type */}
                <div className="simulator-group">
                  <div className="sim-step-label">Sequence 01 // Configuration</div>
                  <div className="sim-field-label">Select Dosa Core Matrix</div>
                  <div className="dosa-chips" id="dosaTypeContainer">
                    {dosas.map((dosa) => (
                      <button 
                        key={dosa.name}
                        type="button"
                        className={`dosa-chip ${selectedDosa === dosa.name ? 'active' : ''}`}
                        onClick={() => {
                          playClick();
                          setSelectedDosa(dosa.name);
                          setSelectedDosaDesc(dosa.desc);
                        }}
                      >
                        <span className="dosa-chip-title">{dosa.name}</span>
                        <span className="dosa-chip-desc">{dosa.shortDesc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 2: Crispy Index */}
                <div className="simulator-group">
                  <div className="sim-step-label">Sequence 02 // Baking Specs</div>
                  <div className="sim-field-label">
                    Crispy Index
                    <span className="val-bubble" id="crispyVal">{crispyValue}%</span>
                  </div>
                  <div className="slider-container">
                    <input 
                      type="range" 
                      id="crispySlider" 
                      min="20" 
                      max="100" 
                      value={crispyValue} 
                      onChange={(e) => setCrispyValue(Number(e.target.value))}
                    />
                  </div>
                </div>

                {/* Step 3: Ghee level */}
                <div className="simulator-group">
                  <div className="sim-step-label">Sequence 03 // Fuel Inject</div>
                  <div className="sim-field-label">
                    Ghee Infusion
                    <span className="val-bubble" id="gheeVal">{gheeStages[gheeValue - 1]}</span>
                  </div>
                  <div className="slider-container">
                    <input 
                      type="range" 
                      id="gheeSlider" 
                      min="1" 
                      max="3" 
                      value={gheeValue} 
                      onChange={(e) => setGheeValue(Number(e.target.value))}
                    />
                  </div>
                </div>

                {/* Launch Button */}
                <button 
                  type="button" 
                  className="launch-btn" 
                  id="launchBtn" 
                  onClick={handleLaunchSequence} 
                  disabled={simulatorRunning}
                >
                  <Navigation strokeWidth={2.5} />
                  Initiate Launch Sequence
                </button>
                <div className="audio-notice">⚠️ Synthesizer Audio Available. Turn up sound.</div>
              </div>

              {/* Holographic HUD screen */}
              <div className="hud-screen">
                <div className="hud-header">
                  <div className="hud-title">AIRDOSA SYSTEM LAUNCH PANEL // v4.5</div>
                  <div className="hud-ver">GRID_SECURE</div>
                </div>

                <div className="hud-interior">
                  <div className="hud-left-panel">
                    <div className="hud-telemetry-item">
                      <span className="hud-label">STATUS</span>
                      <span className="hud-val" id="statusVal" style={{ color: statusColor }}>{statusVal}</span>
                    </div>
                    <div className="hud-telemetry-item">
                      <span className="hud-label">ALTITUDE</span>
                      <span className="hud-val" id="altitudeVal">{altitudeVal}</span>
                    </div>
                    <div className="hud-telemetry-item">
                      <span className="hud-label">VELOCITY</span>
                      <span className="hud-val" id="velocityVal">{velocityVal}</span>
                    </div>
                    <div className="hud-telemetry-item">
                      <span className="hud-label">THERMAL</span>
                      <span className="hud-val" id="tempVal">{tempVal}</span>
                    </div>
                  </div>

                  <div className="hud-center-display">
                    <svg id="flight-map" viewBox="0 0 200 200">
                      <defs>
                        <pattern id="radar-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(6, 182, 212, 0.08)" stroke-width="0.5" />
                        </pattern>
                      </defs>
                      {/* Base grid */}
                      <rect width="200" height="200" fill="url(#radar-grid)" />
                      
                      {/* Radar circular markings */}
                      <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(6, 182, 212, 0.12)" stroke-width="0.8" />
                      <circle cx="100" cy="100" r="60" fill="none" stroke="rgba(6, 182, 212, 0.08)" stroke-width="0.8" />
                      <circle cx="100" cy="100" r="30" fill="none" stroke="rgba(6, 182, 212, 0.04)" stroke-width="0.8" />
                      <line x1="100" y1="5" x2="100" y2="195" stroke="rgba(6, 182, 212, 0.08)" stroke-width="0.5" />
                      <line x1="5" y1="100" x2="195" y2="100" stroke="rgba(6, 182, 212, 0.08)" stroke-width="0.5" />
                      
                      {/* Active radar sweep */}
                      <line id="radar-sweep" x1="100" y1="100" x2="100" y2="10" stroke="rgba(6, 182, 212, 0.25)" stroke-width="1.2" />

                      {/* Flight path line */}
                      <path id="flight-path" d="M 30 170 Q 75 140 100 100 T 170 30" fill="none" stroke="rgba(245, 158, 11, 0.15)" stroke-width="1.5" stroke-dasharray="3 3" />
                      <path ref={flightPathActiveRef} id="flight-path-active" d="M 30 170 Q 75 140 100 100 T 170 30" fill="none" stroke="var(--accent-gold)" stroke-width="2" stroke-dasharray="400" stroke-dashoffset="400" />
                      
                      {/* Waypoint nodes */}
                      <circle cx="30" cy="170" r="3" fill="var(--accent-teal)" />
                      <text x="36" y="174" fill="rgba(6, 182, 212, 0.7)" font-size="5" font-family="monospace">BAY_2</text>
                      
                      <circle cx="170" cy="30" r="3" fill="var(--accent-gold)" />
                      <text x="136" y="27" fill="rgba(245, 158, 11, 0.7)" font-size="5" font-family="monospace">WINDOW_B</text>
                      
                      {/* Drone entity */}
                      <g ref={hudDroneRef} id="hud-drone" style={{ transform: 'translate(30px, 170px)', opacity: 0 }}>
                        <circle cx="0" cy="0" r="5" fill="rgba(245, 158, 11, 0.15)" stroke="var(--accent-gold)" stroke-width="1" />
                        {/* Visual telemetry cursor */}
                        <circle cx="0" cy="0" r="10" fill="none" stroke="rgba(245, 158, 11, 0.2)" stroke-width="0.5" stroke-dasharray="2 2" />
                        <line x1="-7" y1="0" x2="7" y2="0" stroke="var(--accent-gold)" stroke-width="0.8" />
                        <line x1="0" y1="-7" x2="0" y2="7" stroke="var(--accent-gold)" stroke-width="0.8" />
                      </g>
                    </svg>
                  </div>
                </div>
                
                <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', textAlign: 'right', borderTop: '1px solid rgba(6, 182, 212, 0.15)', paddingTop: '10px', marginTop: '10px' }}>
                  SYSTEM_HEURISTICS: LOCALIZED_GPS_LOCK // OK
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="section" id="pricing">
        <div className="container">
          <div className="section-header reveal">
            <span className="section-tag">Corridor Access plans</span>
            <h2 className="section-title">Drone Flight <span>Subscriptions</span></h2>
            <p className="section-subtitle">Choose your access level to our priority airspace flight corridors. Get crispy dosas when hunger hits.</p>
          </div>

          <div className="pricing-grid">
            {/* Plan 1 */}
            <div className="pricing-card reveal" style={{ transitionDelay: '0s' }}>
              <div className="pricing-tier">Chutney Cadet</div>
              <div className="pricing-desc">For the casual morning craver who loves fresh food.</div>
              <div className="pricing-price">₹499<span>/month</span></div>
              
              <ul className="pricing-features">
                <li className="pricing-feature">
                  <Check />
                  8 standard drone deliveries
                </li>
                <li className="pricing-feature">
                  <Check />
                  Flight times under 10 minutes
                </li>
                <li className="pricing-feature">
                  <Check />
                  Standard batter matrix selection
                </li>
                <li className="pricing-feature">
                  <Check />
                  Classic Coconut Chutney cups
                </li>
                <li className="pricing-feature" style={{ color: 'var(--text-muted)', textDecoration: 'line-through', opacity: 0.6 }}>
                  <Check style={{ stroke: 'var(--text-muted)' }} />
                  Custom Crispness index adjustments
                </li>
              </ul>

              <button 
                type="button" 
                className="pricing-btn pricing-btn-outline select-plan-btn"
                onClick={() => handleSelectPlan("Chutney Cadet")}
              >
                Select Cadet Plan
              </button>
            </div>

            {/* Plan 2 */}
            <div className="pricing-card popular reveal" style={{ transitionDelay: '0.1s' }}>
              <div className="pricing-tier">Ghee Emperor</div>
              <div className="pricing-desc">For the ultimate dosa connoisseur demanding priority corridors.</div>
              <div className="pricing-price">₹1,499<span>/month</span></div>
              
              <ul className="pricing-features">
                <li className="pricing-feature">
                  <Check />
                  Unlimited drone deliveries
                </li>
                <li className="pricing-feature">
                  <Check />
                  Priority lanes (under 5 minutes)
                </li>
                <li className="pricing-feature">
                  <Check />
                  Customizable Crispness Index
                </li>
                <li className="pricing-feature">
                  <Check />
                  Organic A2 Ghee batter formula
                </li>
                <li className="pricing-feature">
                  <Check />
                  Triple chutney & sambar containment
                </li>
              </ul>

              <button 
                type="button" 
                className="pricing-btn pricing-btn-solid select-plan-btn"
                onClick={() => handleSelectPlan("Ghee Emperor")}
              >
                Ascend to Emperor
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer>
        <div className="container footer-grid">
          <div className="footer-brand">
            <a href="#" className="footer-logo">
              <svg viewBox="0 0 24 24">
                <path d="M4.5 16.5c-1.5 0-2.5-1-2.5-2.5 0-2.5 4.5-8 4.5-8S11 11.5 11 14c0 1.5-1 2.5-2.5 2.5S6 15.5 6 14.5c0-.5.5-1 .5-1" />
                <path d="M19.5 16.5c-1.5 0-2.5-1-2.5-2.5 0-2.5 4.5-8 4.5-8s4.5 5.5 4.5 8c0 1.5-1 2.5-2.5 2.5S21 15.5 21 14.5c0-.5.5-1 .5-1" />
                <path d="M2 8h20M12 4v16M8 8l4-4 4 4" />
              </svg>
              AirDosa
            </a>
            <p className="footer-desc">
              AirDosa is pioneering autonomous food logistics, transforming standard urban breakfast routes into highly optimized low-altitude supply chains.
            </p>
          </div>

          <div className="footer-links">
            <h4 className="footer-link-title">Navigation</h4>
            <a href="#" className="footer-link">Home</a>
            <a href="#features" className="footer-link">Features</a>
            <a href="#simulator" className="footer-link">Flight Deck</a>
            <a href="#pricing" className="footer-link">Pricing Plans</a>
          </div>

          <div className="footer-newsletter">
            <h4 className="footer-link-title">Airspace Updates</h4>
            <p className="footer-desc" style={{ margin: 0, fontSize: '0.85rem' }}>Subscribe to receive launch announcements in your local area corridor.</p>
            <form className="footer-form-wrapper" id="newsletterForm" onSubmit={handleNewsletterSubmit}>
              <input type="email" placeholder="Enter window coordinate (email)" className="footer-input" required />
              <button type="submit" className="footer-submit-btn">Alert</button>
            </form>
          </div>
        </div>

        <div className="container footer-bottom">
          <div>© 2026 AirDosa Technologies Pvt. Ltd. Aerospace breakfast. All rights reserved.</div>
          <div className="footer-socials">
            <a href="#" className="footer-social-link" aria-label="Twitter">
              <Twitter />
            </a>
            <a href="#" className="footer-social-link" aria-label="GitHub">
              <Github />
            </a>
            <a href="#" className="footer-social-link" aria-label="Instagram">
              <Instagram />
            </a>
          </div>
        </div>
      </footer>

      {/* Modal Overlay */}
      <div className={`modal-overlay ${modalOpen ? 'open' : ''}`} id="modalOverlay" onClick={(e) => { if(e.target.id === 'modalOverlay') setModalOpen(false); }}>
        <div className="modal-box">
          <button className="modal-close-btn" onClick={() => setModalOpen(false)} aria-label="Close Modal">
            <X />
          </button>
          <div className="modal-icon-wrapper">
            <CheckCircle2 size={36} strokeWidth={2.5} />
          </div>
          <h3 className="modal-title" id="modalTitle">{modalTitle}</h3>
          <p className="modal-text" dangerouslySetInnerHTML={{ __html: modalText }}></p>
          <button className="btn-main" style={{ margin: '0 auto', padding: '12px 30px' }} onClick={() => setModalOpen(false)}>Acknowledge</button>
        </div>
      </div>
    </>
  );
}
