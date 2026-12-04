import React, { useState } from "react";

const SUPABASE_URL = String(import.meta.env.VITE_SUPABASE_URL || "").replace(/\/+$/, "");
const PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "";

const DEMO_RECORDS = {
  school: [
    {
      id: "school-demo-001",
      parent_name: "Sample Parent",
      student_name: "Sample Student",
      phone: "+95 9 000 000 001",
      class_interest: "Grade 8 (sample)",
      preferred_contact: "Phone",
      message: "[DEMO RECORD] Please send the sample admissions information.",
      created_at: "2026-12-03T03:30:00.000Z",
    },
    {
      id: "school-demo-002",
      parent_name: "Example Guardian",
      student_name: "Example Learner",
      phone: "+95 9 000 000 002",
      class_interest: "Grade 10 (sample)",
      preferred_contact: "Messaging app",
      message: "[DEMO RECORD] I would like to ask about arranging a school visit.",
      created_at: "2026-12-02T07:15:00.000Z",
    },
  ],
  gym: [
    {
      id: "gym-demo-001",
      name: "Sample Member",
      phone: "+95 9 000 000 101",
      email: "sample.member@example.invalid",
      interest: "Membership options (sample)",
      experience: "Returning after a break",
      preferred_contact: "Phone",
      message: "[DEMO RECORD] Please share sample membership information.",
      created_at: "2026-12-03T04:10:00.000Z",
    },
    {
      id: "gym-demo-002",
      name: "Example Visitor",
      phone: "+95 9 000 000 102",
      email: null,
      interest: "First visit / facility tour",
      experience: "I'm new to training",
      preferred_contact: "Messaging app",
      message: "[DEMO RECORD] I would like to ask about a first visit.",
      created_at: "2026-12-02T09:20:00.000Z",
    },
  ],
  cafe: [
    {
      id: "cafe-demo-001",
      name: "Sample Guest",
      contact: "+95 9 000 000 201",
      email: "sample.guest@example.invalid",
      enquiry_type: "Visit / table enquiry",
      desired_date: "2026-12-10",
      desired_time: "10:30:00",
      party_size: 2,
      details: "[DEMO RECORD] This is a sample visit enquiry, not a real booking.",
      created_at: "2026-12-03T05:00:00.000Z",
    },
    {
      id: "cafe-demo-002",
      name: "Example Customer",
      contact: "+95 9 000 000 202",
      email: null,
      enquiry_type: "Menu / dietary question",
      desired_date: null,
      desired_time: null,
      party_size: null,
      details: "[DEMO RECORD] Please confirm sample menu details and allergens.",
      created_at: "2026-12-02T08:45:00.000Z",
    },
  ],
};

function formatValue(key, value) {
  if (value === null || value === undefined || value === "") return "—";
  if (key === "created_at") return new Date(value).toLocaleString();
  if (key === "desired_time") return String(value).slice(0, 5);
  return String(value);
}

async function readJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || data.msg || data.error_description || "The request could not be completed.");
  }
  return data;
}

export default function StaffInbox({ siteKey, table, siteName, fields }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [signedInEmail, setSignedInEmail] = useState("");
  const [records, setRecords] = useState([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  async function loadLiveInbox(token) {
    const headers = {
      apikey: PUBLISHABLE_KEY,
      Authorization: "Bearer " + token,
    };

    const assignmentResponse = await fetch(
      SUPABASE_URL + "/rest/v1/client_site_admins?select=site_key&site_key=eq." + encodeURIComponent(siteKey) + "&limit=1",
      { headers }
    );
    const assignments = await readJson(assignmentResponse);

    if (!Array.isArray(assignments) || assignments.length === 0) {
      throw new Error("This account is signed in but has not been assigned access to this business's inbox.");
    }

    const enquiryResponse = await fetch(
      SUPABASE_URL + "/rest/v1/" + table + "?select=*&order=created_at.desc&limit=100",
      { headers }
    );
    const rows = await readJson(enquiryResponse);
    setRecords(Array.isArray(rows) ? rows : []);
  }

  async function signIn(event) {
    event.preventDefault();
    if (busy) return;

    if (!SUPABASE_URL || !PUBLISHABLE_KEY) {
      setStatus("Staff login is not configured for this site yet. Add the Supabase URL and publishable key to the site's runtime environment.");
      return;
    }

    setBusy(true);
    setStatus("");

    try {
      const response = await fetch(SUPABASE_URL + "/auth/v1/token?grant_type=password", {
        method: "POST",
        headers: {
          apikey: PUBLISHABLE_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const session = await readJson(response);

      if (!session.access_token) {
        throw new Error("Supabase did not return a valid staff session.");
      }

      await loadLiveInbox(session.access_token);
      setAccessToken(session.access_token);
      setSignedInEmail(email.trim());
      setPassword("");
      setPreviewOpen(false);
    } catch (error) {
      setRecords([]);
      setStatus(error instanceof Error ? error.message : "Sign-in failed. Please check the account and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function refreshInbox() {
    if (!accessToken || busy) return;
    setBusy(true);
    setStatus("");
    try {
      await loadLiveInbox(accessToken);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "The inbox could not be refreshed.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    if (accessToken && SUPABASE_URL && PUBLISHABLE_KEY) {
      try {
        await fetch(SUPABASE_URL + "/auth/v1/logout", {
          method: "POST",
          headers: {
            apikey: PUBLISHABLE_KEY,
            Authorization: "Bearer " + accessToken,
          },
        });
      } catch {
        // Clear the in-memory session even if the network request fails.
      }
    }
    setAccessToken("");
    setSignedInEmail("");
    setRecords([]);
    setStatus("You have been signed out.");
  }

  const visibleRecords = previewOpen ? DEMO_RECORDS[siteKey] || [] : records;

  return (
    <section className="staff-inbox-section" aria-labelledby={"staff-inbox-title-" + siteKey}>
      <div className="staff-inbox-inner">
        <div className="staff-inbox-heading">
          <span className="staff-inbox-kicker">PRIVATE BUSINESS AREA</span>
          <h2 id={"staff-inbox-title-" + siteKey}>{siteName} staff inbox</h2>
          <p>Authorised staff can sign in to view enquiries assigned to this business. Access is controlled by Supabase Auth and row-level database policies.</p>
        </div>

        {!accessToken ? (
          <div className="staff-inbox-login">
            <form onSubmit={signIn}>
              <label>
                <span>Staff email</span>
                <input
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Your invited staff email"
                  required
                />
              </label>
              <label>
                <span>Password</span>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </label>
              <button className="staff-inbox-button" type="submit" disabled={busy || !SUPABASE_URL || !PUBLISHABLE_KEY}>
                {busy ? "Signing in…" : "Sign in to staff inbox"}
              </button>
              {(!SUPABASE_URL || !PUBLISHABLE_KEY) && (
                <p className="staff-inbox-hint">Supabase runtime configuration is still required.</p>
              )}
            </form>
            <div className="staff-inbox-demo">
              <strong>Want to preview the layout?</strong>
              <p>The sample records below are synthetic examples. They are not stored in Supabase and are not real customer enquiries.</p>
              <button className="staff-inbox-button staff-inbox-button-secondary" type="button" onClick={() => setPreviewOpen((value) => !value)}>
                {previewOpen ? "Hide sample inbox" : "Preview sample inbox"}
              </button>
            </div>
          </div>
        ) : (
          <div className="staff-inbox-session">
            <div className="staff-inbox-session-bar">
              <p>Signed in as <strong>{signedInEmail}</strong></p>
              <div>
                <button className="staff-inbox-button staff-inbox-button-secondary" type="button" onClick={refreshInbox} disabled={busy}>
                  {busy ? "Refreshing…" : "Refresh"}
                </button>
                <button className="staff-inbox-button staff-inbox-button-secondary" type="button" onClick={signOut}>Sign out</button>
              </div>
            </div>
            <p className="staff-inbox-hint">Showing the latest 100 enquiries visible to this assigned account.</p>
          </div>
        )}

        {status && <p className="staff-inbox-status" role="status">{status}</p>}

        {previewOpen && !accessToken && (
          <div className="staff-inbox-preview-note">SAMPLE DATA ONLY — do not treat these entries as real enquiries.</div>
        )}

        {(previewOpen || accessToken) && (
          <div className="staff-inbox-records">
            {visibleRecords.length === 0 ? (
              <p className="staff-inbox-empty">There are no enquiries to show yet.</p>
            ) : (
              visibleRecords.map((record) => (
                <article className="staff-inbox-record" key={record.id}>
                  <div className="staff-inbox-record-top">
                    <span>{previewOpen && !accessToken ? "DEMO ENQUIRY" : "CUSTOMER ENQUIRY"}</span>
                    <time>{formatValue("created_at", record.created_at)}</time>
                  </div>
                  <dl>
                    {fields.map((field) => (
                      record[field.key] !== undefined && record[field.key] !== null && record[field.key] !== "" ? (
                        <div key={field.key}>
                          <dt>{field.label}</dt>
                          <dd>{formatValue(field.key, record[field.key])}</dd>
                        </div>
                      ) : null
                    ))}
                  </dl>
                </article>
              ))
            )}
          </div>
        )}
      </div>
    </section>
  );
}
