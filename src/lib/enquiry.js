export async function sendGymEnquiry(payload) {
  const endpoint = import.meta.env.VITE_GYM_ENQUIRY_ENDPOINT;

  if (!endpoint) {
    return { sent: false, reason: "not-configured" };
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...payload,
      formName: "smart-body-gym-enquiry",
      submittedAt: new Date().toISOString(),
    }),
  });

  if (!response.ok) {
    throw new Error("The enquiry could not be sent. Please try again later.");
  }

  return { sent: true };
}
