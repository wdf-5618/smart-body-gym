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
  return insertEnquiry("gym_enquiries", {
    name: payload.name,
    phone: payload.phone,
    email: payload.email || null,
    interest: payload.interest,
    experience: payload.experience || "",
    preferred_contact: payload.preferredContact,
    message: payload.message || "",
    consent: payload.consent === true,
  });
}
