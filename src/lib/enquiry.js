const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function insertEnquiry(table, row) {
  let projectUrl = String(import.meta.env.VITE_SUPABASE_URL || "");
  while (projectUrl.endsWith("/")) projectUrl = projectUrl.slice(0, -1);
  const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!projectUrl || !publishableKey) {
    return { sent: false, reason: "not-configured" };
  }

  const response = await fetch(projectUrl + "/rest/v1/" + table, {
    method: "POST",
    headers: {
      apikey: publishableKey,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(row),
  });

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error("Too many attempts. Please wait a moment and try again.");
    }
    throw new Error("The enquiry could not be submitted. Please try again later.");
  }

  return { sent: true };
}

export async function sendGymEnquiry(payload) {
  const phoneDigits = String(payload.phone || "").replace(/\D/g, "");
  const email = String(payload.email || "").trim();

  if (String(payload.name || "").trim().length < 2) {
    throw new Error("Please enter your full name.");
  }
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    throw new Error("Please enter a valid phone number with 7 to 15 digits.");
  }
  if (!String(payload.interest || "").trim()) {
    throw new Error("Please choose what you are interested in.");
  }
  if (email && !EMAIL_PATTERN.test(email)) {
    throw new Error("Please enter a valid email address or leave the email field blank.");
  }
  if (payload.preferredContact === "Email" && !email) {
    throw new Error("Please add your email address or choose another contact method.");
  }
  if (payload.consent !== true) {
    throw new Error("Please confirm that the gym may use your details to reply.");
  }

  return insertEnquiry("gym_enquiries", {
    name: payload.name,
    phone: payload.phone,
    email: email || null,
    interest: payload.interest,
    experience: payload.experience || "",
    preferred_contact: payload.preferredContact,
    message: payload.message || "",
    consent: true,
  });
}
