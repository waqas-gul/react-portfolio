// Compact project pages only: what each project is and who it is for, in a few sentences (template
// section 2). Kept out of projects.ts, which the home page and the work index load, so they do not
// carry text only the compact pages show.
export const SUMMARIES: Record<string, string> = {
  stockflow:
    "A shop in Pakistan bills customers, keeps its stock and settles supplier and customer accounts with StockFlow, a Windows app that needs no internet. Invoices print straight to the shop’s printer. The database is backed up every day, at closing and before every upgrade, and each copy is checked before it replaces the last. Updates arrive inside the app and install only if their size and SHA-256 hash match the release.",
  "mindtune-website":
    "MindTune Innovations designs connected devices, from circuit boards and firmware to EEG wearables and the cloud apps behind them. I redesigned and rebuilt its website: a page for each service, technical articles, dark and light themes and custom engineering illustrations. Every page is pre-rendered, and browser and accessibility tests run on every change. The homepage weighed 247 kB when measured on 11 December 2026.",
  "local-saver":
    "Moving a file from a phone to a laptop should not need a cable or a chat app. Devices on the same Wi-Fi see each other’s shared text, images and files at once; anything else travels through a secure link, a QR code or a short code, with an optional password and an expiry. The first four build phases are complete and tested locally; nothing is deployed yet.",
  "movers-and-packers-dubai":
    "A marketing site for a moving company in Dubai, in English and Arabic. One click switches the language and turns the layout right to left; WhatsApp and call buttons sit on every page, with a call bar fixed to the bottom of phones. Plain HTML, Tailwind CSS and a little JavaScript keep it light and simple to host.",
  shadesco:
    "Early client work from 2025, still live under the client’s own domain: the website of a cleaning company in the UAE, with its services from offices to pools, customer reviews, the team, a project gallery and a contact form. Built with HTML, SCSS, Bootstrap and jQuery.",
  "zaroori-zameen":
    "My final-year project starts from BuildEstate, an open-source real-estate platform. I moved it to Pakistan’s market: the AI advisor now reads listings and price trends from Zameen.com, for cities such as Islamabad, Peshawar and Karachi, in rupees. I added listings submitted by users with admin approval or rejection, favourites, a buyer questionnaire, a user dashboard and the help and policy pages.",
  "soc-dashboard":
    "A security operations dashboard ITSOLERA offered to its clients as a service. It gathers alerts from Wazuh with severity summaries and the state of every monitored device, adds views for MITRE ATT&CK, threat hunting and vulnerabilities, and tracks compliance against standards such as PCI DSS and NIST 800-53. Analysts sign in with an emailed one-time code.",
  moneybook:
    "A private ledger for shopkeepers and individuals to record money given and received, offline and without an account. It is at the foundation stage: the product plan, architecture, database design and screen mockups are done, and the app itself is being built. The features below are designed, not yet shipped.",
  "ai-complaint-management":
    "A Flask application that reads each customer complaint, sorts it into one of 11 financial categories with a scikit-learn model (TF-IDF features and logistic regression), sends it to the responsible department with an email alert, and escalates anything left open for more than 24 hours.",
  "itsolera-website":
    "ITSOLERA’s company website as I built it in 2025: service, training, product, news and blog pages, online course registration, intern verification by reference number against records the admin uploads as CSV, and an admin panel for the content. The site now at itsolera.com is a later rebuild by others, so this page links only to my code.",
};
