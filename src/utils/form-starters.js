const q = (label, type = "text", required = true, options = []) => ({ label, type, required, options, placeholder: "" });

export const formStarters = [
  { id: "blank", title: "Untitled form", description: "", fields: [q("Your name")] },
  {
    id: "feedback",
    title: "Feedback form",
    description: "Tell us what you think.",
    fields: [q("Your name"), q("Rating", "select", true, ["Excellent", "Good", "Average", "Poor"]), q("Comments", "textarea", false)],
  },
  {
    id: "event",
    title: "Event registration",
    description: "Register for the event.",
    fields: [q("Full name"), q("Email", "email"), q("Year of study", "select", true, ["1st", "2nd", "3rd", "4th"]), q("I agree to the rules", "checkbox")],
  },
  {
    id: "contact",
    title: "Contact form",
    description: "Send us a message.",
    fields: [q("Name"), q("Email", "email"), q("Phone", "number", false), q("Message", "textarea")],
  },
];
