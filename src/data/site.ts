export const person = {
  name: "Piyush Ranjan Shaw",
  role: "AI · SWE",
  email: "shawpiyush2001@gmail.com",
  github: "https://github.com/shaw-piyush",
  linkedin: "https://www.linkedin.com/in/piyush-ranjan-shaw-8605ab1a3/",
  resume: "/resume.pdf",
  location: "Buffalo, NY",
  /**
   * Work-authorization line, shown in the Now panel and under the contact line. Nowhere else.
   * Piyush is confirming this wording with UB's international student office before deploying. null hides it.
   */
  workAuth: "F-1 · CPT-eligible for Summer 2027" as string | null,
  /** One sentence in Piyush's voice for the "Outside work" row in Background. null hides it. */
  outsideWork: null as string | null,
};

const subject = "Summer 2027 internship";

/** Opens a new message in Gmail on the web (desktop). */
export const gmailCompose = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
  person.email,
)}&su=${encodeURIComponent(subject)}`;

/** Opens the visitor's own mail app. Used on phones, where the Gmail web link is unreliable. */
export const mailto = `mailto:${person.email}?subject=${encodeURIComponent(subject)}`;
