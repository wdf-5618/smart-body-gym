import React, { useState } from "react";
import { gym } from "./content.js";
import { sendGymEnquiry } from "./lib/enquiry.js";
import StaffInbox from "./components/StaffInbox.jsx";

const navigation = [
  ["Training", "#training"],
  ["Membership", "#membership"],
  ["Questions", "#questions"],
];

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 10h11M10 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Header({ showStaff, setShowStaff }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="header-brand-group">
          <a className="brand" href="#top" aria-label="Smart Body Gym home">
            <span className="brand-symbol" aria-hidden="true">
              <i /><i /><i />
            </span>
            <span className="brand-name">SMART<span>BODY</span>
              <small>GYM</small>
            </span>
          </a>
          <button className="staff-access-trigger" type="button" aria-expanded={showStaff} onClick={() => setShowStaff((value) => !value)}>
            {showStaff ? "Close staff access" : "Staff access"}
          </button>
        </div>
        <button
          className="menu-toggle"
          type="button"
          aria-controls="site-nav"
          aria-expanded={open}
          aria-label={open ? "Close navigation" : "Open navigation"}
          onClick={() => setOpen((value) => !value)}
        >
          <span /><span />
        </button>
        <nav id="site-nav" className={open ? "site-nav is-open" : "site-nav"} aria-label="Main navigation">
          {navigation.map(([label, href]) => (
            <a href={href} key={href} onClick={() => setOpen(false)}>{label}</a>
          ))}
          <a className="nav-join" href="#enquire" onClick={() => setOpen(false)}>Join the conversation <Arrow /></a>
        </nav>
      </div>
    </header>
  );
}

function ProgrammeCard({ item }) {
  return (
    <article className="programme-card">
      <div className="programme-top">
        <span>{item.number}</span>
        <strong aria-hidden="true">{item.symbol}</strong>
      </div>
      <h3>{item.title}</h3>
      {item.priceLabel && <strong className="membership-price">{item.priceLabel}</strong>}
      <p>{item.description}</p>
      <a href="#enquire" className="card-link">Ask about this <Arrow /></a>
    </article>
  );
}

function MembershipCard({ item }) {
  return (
    <article className="membership-card">
      <span className="membership-line" />
      <h3>{item.title}</h3>
      <p>{item.description}</p>
      <a href="#enquire" className="text-link">{item.action} <Arrow /></a>
    </article>
  );
}

function EnquiryForm() {
  const [status, setStatus] = useState(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const payload = {
      name: String(fields.get("name") || "").trim(),
      phone: String(fields.get("phone") || "").trim(),
      email: String(fields.get("email") || "").trim(),
      interest: String(fields.get("interest") || "").trim(),
      experience: String(fields.get("experience") || "").trim(),
      preferredContact: String(fields.get("preferredContact") || "Phone"),
      message: String(fields.get("message") || "").trim(),
      consent: fields.get("consent") === "on",
    };

    if (!payload.name || !payload.phone || !payload.interest || !payload.consent) {
      setStatus({ type: "error", text: "Please complete the required fields and confirm that the gym may use your details to reply." });
      return;
    }

    setBusy(true);
    setStatus(null);

    try {
      const result = await sendGymEnquiry(payload);
      if (result.sent) {
        form.reset();
        setDraft("");
        setStatus({ type: "success", text: "Your enquiry was saved successfully. Smart Body Gym has not been notified automatically." });
      } else {
        setDraft([
          "Membership / training enquiry — Smart Body Gym",
          "Name: " + payload.name,
          "Phone: " + payload.phone,
          "Email: " + (payload.email || "Not provided"),
          "Enquiry: " + payload.interest,
          "Experience: " + (payload.experience || "Not provided"),
          "Preferred contact: " + payload.preferredContact,
          "Message: " + (payload.message || "None"),
        ].join("\n"));
        setStatus({
          type: "notice",
          text: "The gym's enquiry inbox is not connected yet. Nothing has been sent or stored. Copy the enquiry below and contact the gym through its confirmed channel.",
        });
      }
    } catch (error) {
      setStatus({ type: "error", text: error instanceof Error ? error.message : "The enquiry could not be prepared. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft);
      setStatus({ type: "success", text: "Enquiry copied. It has not been sent to the gym." });
    } catch {
      setStatus({ type: "error", text: "Clipboard access was unavailable. Select the text and copy it manually." });
    }
  }

  return (
    <div className="enquiry-card">
      <div className="form-heading">
        <span className="kicker">YOUR NEXT REP STARTS HERE</span>
        <h3>Tell us what you're working towards.</h3>
        <p>Ask about membership, coaching or a first visit. The gym will confirm the current options with you.</p>
      </div>
      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          <label className="field">
            <span>Your name <b>*</b></span>
            <input name="name" autoComplete="name" maxLength="100" placeholder="Full name" required />
          </label>
          <label className="field">
            <span>Phone number <b>*</b></span>
            <input name="phone" type="tel" autoComplete="tel" maxLength="40" placeholder="Contact number" required />
          </label>
          <label className="field">
            <span>Email address</span>
            <input name="email" type="email" autoComplete="email" maxLength="120" placeholder="you@example.com" />
          </label>
          <label className="field">
            <span>What are you interested in? <b>*</b></span>
            <select name="interest" defaultValue="" required>
              <option value="" disabled>Select an enquiry</option>
              <option>Membership options</option>
              <option>Strength training</option>
              <option>Conditioning / fitness</option>
              <option>Personal coaching</option>
              <option>First visit / facility tour</option>
              <option>Other question</option>
            </select>
          </label>
          <label className="field">
            <span>Training experience</span>
            <select name="experience" defaultValue="">
              <option value="">Prefer not to say</option>
              <option>I'm new to training</option>
              <option>Returning after a break</option>
              <option>I train regularly</option>
            </select>
          </label>
          <label className="field">
            <span>Preferred contact</span>
            <select name="preferredContact" defaultValue="Phone">
              <option>Phone</option>
              <option>SMS</option>
              <option>Email</option>
              <option>Messaging app</option>
            </select>
          </label>
          <label className="field field-wide">
            <span>Anything else we should know?</span>
            <textarea name="message" rows="4" maxLength="600" placeholder="Share your question or the best time to reach you." />
          </label>
        </div>
        <label className="consent-field">
          <input type="checkbox" name="consent" required />
          <span>I agree that Smart Body Gym may use these details to respond to this enquiry.</span>
        </label>
        <button className="button button-lime form-submit" type="submit" disabled={busy}>
          {busy ? "Sending…" : "Send my enquiry"} <Arrow />
        </button>
        <p className="privacy-note">Please avoid including sensitive health information in this form.</p>
        {status && <div className={"form-status status-" + status.type} role={status.type === "error" ? "alert" : "status"}>{status.text}</div>}
        {draft && (
          <div className="draft-panel">
            <label htmlFor="enquiry-draft">Your enquiry text</label>
            <textarea id="enquiry-draft" rows="8" readOnly value={draft} />
            <button className="button button-outline" type="button" onClick={copyDraft}>Copy enquiry</button>
          </div>
        )}
      </form>
    </div>
  );
}

function App() {
  const [activeFaq, setActiveFaq] = useState(0);
  const [showStaff, setShowStaff] = useState(false);

  return (
    <div id="top" className="app-shell">
      <div className="demo-preview-banner" role="note">
        <strong>DEMO PREVIEW ONLY</strong>
        <span>Sample business details, programmes, menu items, prices and contacts. Not approved for real customer use.</span>
      </div>
      <Header showStaff={showStaff} setShowStaff={setShowStaff} />
      <main id="main">
        <section className="hero">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="eyebrow"><span /> BUILT BY CONSISTENCY</p>
              <h1>STRONGER<br />BY <em>CHOICE.</em></h1>
              <p>{gym.introduction}</p>
              <div className="hero-actions">
                <a className="button button-lime" href="#enquire">Find your starting point <Arrow /></a>
                <a className="hero-secondary" href="#training">Explore training <span>↓</span></a>
              </div>
            </div>
            <div className="hero-visual" role="img" aria-label="Abstract graphic of a weight plate and barbell">
              <div className="visual-ring ring-a" />
              <div className="visual-ring ring-b" />
              <div className="weight-plate plate-left"><span>SB</span></div>
              <div className="weight-bar" />
              <div className="weight-plate plate-right"><span>SB</span></div>
              <div className="visual-stamp">SHOW UP<br />MOVE WELL<br />REPEAT.</div>
              <span className="visual-coordinate">01 / TRAINING</span>
            </div>
            <div className="hero-foot">
              <span>SMART BODY GYM</span>
              <span>TRAINING • PROGRESS • COMMUNITY</span>
              <span>SCROLL TO EXPLORE ↓</span>
            </div>
          </div>
        </section>

        <section className="intro-section section-wrap">
          <div className="intro-label">
            <span className="eyebrow">THE SMART BODY APPROACH</span>
            <span className="intro-number">01—03</span>
          </div>
          <div className="intro-copy">
            <h2>Fitness is not a finish line. It's a <em>practice.</em></h2>
            <p>
              A good training routine should make sense for your goals, your experience and your everyday life. Start with a conversation about what you want to improve and what support is available.
            </p>
          </div>
        </section>

        <section className="training-section section-wrap" id="training">
          <div className="section-heading">
            <span className="eyebrow">MOVE WITH INTENTION</span>
            <h2>Find the work<br />that moves you forward.</h2>
            <p>Ask the team which sessions, equipment and coaching options are currently available. These programme labels are enquiry categories, not a published class timetable.</p>
          </div>
          <div className="programme-grid">
            {gym.programmes.map((item) => <ProgrammeCard key={item.number} item={item} />)}
          </div>
        </section>

        <section className="manifesto">
          <div className="manifesto-inner section-wrap">
            <span className="eyebrow">THE EVERYDAY ADVANTAGE</span>
            <p>SHOW UP.<br /><em>GET BETTER.</em><br />KEEP GOING.</p>
            <div className="manifesto-note">
              <span className="manifesto-mark">+</span>
              <span>Progress is built one session at a time.</span>
            </div>
          </div>
        </section>

        <section className="membership-section section-wrap" id="membership">
          <div className="membership-heading">
            <div>
              <span className="eyebrow">MAKE YOUR NEXT MOVE</span>
              <h2>Membership, coaching<br />and your first visit.</h2>
            </div>
            <p>The amounts below are illustrative sample prices for this preview only. The gym must confirm every rate, term and schedule before publication.</p>
          </div>
          <div className="membership-grid">
            {gym.membership.map((item) => <MembershipCard item={item} key={item.title} />)}
          </div>
        </section>

        <section className="faq-section section-wrap" id="questions">
          <div className="faq-intro">
            <span className="eyebrow">GOOD TO KNOW</span>
            <h2>Before you<br />get started.</h2>
          </div>
          <div className="faq-list">
            {gym.faqs.map((item, index) => {
              const expanded = activeFaq === index;
              return (
                <article className={"faq-item" + (expanded ? " is-open" : "")} key={item.question}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={"faq-" + index}
                      onClick={() => setActiveFaq(expanded ? -1 : index)}
                    >
                      {item.question}<span aria-hidden="true">{expanded ? "−" : "+"}</span>
                    </button>
                  </h3>
                  <div id={"faq-" + index} hidden={!expanded} className="faq-answer"><p>{item.answer}</p></div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="enquiry-section" id="enquire">
          <div className="enquiry-inner section-wrap">
            <div className="enquiry-copy">
              <span className="eyebrow">READY WHEN YOU ARE</span>
              <h2>Your goals.<br /><em>Your next step.</em></h2>
              <p>Tell Smart Body Gym what you're looking for. The team can explain current membership options and arrange the next step.</p>
              <div className="contact-placeholder">
                <span>DEMO CONTACT DETAILS</span>
                <p><b>Address:</b> {gym.contact.address}</p>
                <p><b>Phone:</b> {gym.contact.phone}</p>
                <p><b>Email:</b> {gym.contact.email}</p>
                <p><b>Hours:</b> {gym.contact.openingHours}</p>
              </div>
            </div>
            <EnquiryForm />
          </div>
        </section>
      </main>
      {showStaff && <StaffInbox siteKey="gym" table="gym_enquiries" siteName="Smart Body Gym" fields={[{"key":"created_at","label":"Submitted"},{"key":"name","label":"Name"},{"key":"phone","label":"Phone"},{"key":"email","label":"Email"},{"key":"interest","label":"Interest"},{"key":"experience","label":"Experience"},{"key":"preferred_contact","label":"Preferred contact"},{"key":"message","label":"Message"}]} />}
      <footer className="site-footer">
        <div className="footer-inner">
          <a href="#top" className="footer-brand">SMART<span>BODY</span> GYM</a>
          <p>Train with purpose. Build strength for life.</p>
          <a href="#top">BACK TO TOP ↑</a>
          <small>Business information and membership details must be confirmed by Smart Body Gym before public launch.</small>
        </div>
      </footer>
    </div>
  );
}

export default App;
