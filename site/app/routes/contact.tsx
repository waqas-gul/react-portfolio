import { useState, type FormEvent } from "react";
import { PERSON } from "~/content/profile";
import { REVIEW_BUILD } from "~/lib/review";
import type { Route } from "./+types/contact";
import "~/styles/pages.css";

export const meta: Route.MetaFunction = () => [
  { title: "Contact · Waqas Gul" },
  {
    name: "description",
    content: "Write to Waqas Gul about a product, a role or a project.",
  },
];

const NEEDS = [
  "A product built end to end",
  "A full-time role",
  "Help on an existing product",
  "Something else",
];

// The form is ready for Netlify Forms: a static form with the same name is in the
// pre-rendered HTML, so the host can detect it at deploy time. In the review build nothing is sent.

export default function Contact() {
  const [state, setState] = useState<"idle" | "sent" | "error">("idle");
  const [need, setNeed] = useState(NEEDS[0]!);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    if (REVIEW_BUILD) {
      setState("sent");
      return;
    }
    try {
      const body = new URLSearchParams(new FormData(form) as unknown as Record<string, string>);
      const r = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      setState(r.ok ? "sent" : "error");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="contact">
      <header className="wrap contact__hero">
        <p className="t-label">Contact</p>
        <h1 className="t-display">Have a product to build?</h1>
        <p className="t-lead">
          Tell me what you are making, and where it stands. I read every message myself.
        </p>
      </header>

      <div className="wrap contact__grid">
        <form
          name="contact"
          method="POST"
          data-netlify="true"
          netlify-honeypot="bot-field"
          className="form"
          onSubmit={submit}
          noValidate={false}
          aria-describedby="form-note"
        >
          <input type="hidden" name="form-name" value="contact" />
          <p className="sr-only">
            <label>
              Leave this empty: <input name="bot-field" tabIndex={-1} autoComplete="off" />
            </label>
          </p>

          <fieldset className="form__need">
            <legend className="t-label">What do you need?</legend>
            <div className="form__chips">
              {NEEDS.map((n) => (
                <label key={n} className="pick">
                  <input
                    type="radio"
                    name="need"
                    value={n}
                    checked={need === n}
                    onChange={() => setNeed(n)}
                  />
                  <span>{n}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="form__row">
            <div className="field">
              <label htmlFor="f-name" className="t-label">
                Your name
              </label>
              <input id="f-name" name="name" required autoComplete="name" />
            </div>
            <div className="field">
              <label htmlFor="f-email" className="t-label">
                Email
              </label>
              <input id="f-email" name="email" type="email" required autoComplete="email" />
            </div>
          </div>
          <div className="field">
            <label htmlFor="f-msg" className="t-label">
              Message
            </label>
            <textarea id="f-msg" name="message" rows={6} required minLength={10} />
          </div>

          <div className="form__send">
            <button type="submit" className="btn btn-primary">
              Send message{" "}
              <span className="arr" aria-hidden>
                →
              </span>
            </button>
            <p id="form-note" className="t-small text-3" role="status" aria-live="polite">
              {state === "sent"
                ? REVIEW_BUILD
                  ? "Review build: nothing was sent. After launch this form delivers to Netlify Forms."
                  : "Thank you. Your message is on its way; I reply by email."
                : state === "error"
                  ? `That did not go through. Please email ${PERSON.email} instead.`
                  : "Your details are used only to reply to you."}
            </p>
          </div>
        </form>

        <aside className="contact__direct" aria-labelledby="direct-h">
          <h2 id="direct-h" className="t-label">
            Or directly
          </h2>
          <ul className="direct">
            <li>
              <span className="t-label">Availability</span>
              <span className="direct__link">{PERSON.availability}</span>
            </li>
            <li>
              <span className="t-label">Email</span>
              <a href={`mailto:${PERSON.email}`} className="direct__link">
                {PERSON.email}
              </a>
            </li>
            <li>
              <span className="t-label">LinkedIn</span>
              <a href={PERSON.linkedin} className="direct__link" target="_blank" rel="noreferrer">
                Waqas Gul <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <span className="t-label">GitHub</span>
              <a href={PERSON.github} className="direct__link" target="_blank" rel="noreferrer">
                waqas-gul <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <span className="t-label">Based in</span>
              <span className="direct__link">{PERSON.location}</span>
              <span className="t-small text-3">{PERSON.timezone}</span>
            </li>
            {PERSON.hasCv && (
              <li>
                <span className="t-label">CV</span>
                <a href={PERSON.cv} className="direct__link" download>
                  Download (PDF) <span aria-hidden="true">↓</span>
                </a>
              </li>
            )}
          </ul>
        </aside>
      </div>
    </div>
  );
}
