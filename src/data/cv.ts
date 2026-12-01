// The single source for the CV. The web page (/cv/) and the PDF (/cv-print/, made into
// public/james-sparkes-cv.pdf by `npm run cv:pdf`) are both built from this file, so they stay in sync.
// Text can include simple HTML: <strong> for the bold lead-in, and entities like &ndash;.
import { yearsExperience } from './career';

export const contact = {
  name: 'James Sparkes',
  role: 'Senior Product Designer',
  email: 'hello@jamessparkes.com',
  phone: '+44 7580 271986',          // PDF only, not shown on the website
  website: 'jamessparkes.com',
  linkedin: 'linkedin.com/in/jamessparkesdesign',
};

export const summary = `Senior product designer who turns complex, regulated processes into software people can get through quickly. ${yearsExperience} years designing digital products, including B2B2C platforms in healthtech, ticketing, education and hospitality. I own features end to end like a product manager: discovery with customers, scoping the MVP, design, beta testing, then shipping them as real frontend code, cutting clicks, duplicate data entry and admin time.`;

export type Job = { title: string; dates: string; company: string; location: string; points: string[] };

// Jobs in order. The first `recentJobs` appear in full on the one-page PDF; the rest are behind
// "Earlier experience" on the website.
export const jobs: Job[] = [
  {
    "title": "Senior Product Designer",
    "dates": "Aug 2025 &ndash; Aug 2026",
    "company": "wawa Fertility",
    "location": "London / Hybrid",
    "points": [
      "<strong>Cut referral handling from 20&ndash;40 minutes to a minute or two of checking.</strong> Designed a referral system where AI reads incoming letters, saving hours of admin a day; one clinic went from four referral staff to one.",
      "<strong>Removed manual checking and re-entry from regulatory reporting.</strong> One data model for four regulators (PRISM, BORN, SART, ANZARD) that adapts to any country and validates data upfront.",
      "<strong>Ended repeated data entry for every clinic.</strong> A patient question bank whose answers feed straight into the clinical record, rolled out to all clinics.",
      "<strong>Helped sign three large clinics waiting on treatment planning.</strong> Designed wawa&rsquo;s first treatment planning system: standard templates cover 99% of cases, and it simplified billing and stim sheets.",
      "<strong>Moved clinic setup towards self-serve.</strong> A guided setup flow, chosen at the company all-hands as the template for future implementations.",
      "<strong>Cut extending a medication from about five minutes to one drag.</strong> One of many fixes saving doctors, nurses and admin time, up to an hour or two on busy days.",
      "<strong>Brought designing with AI to wawa early.</strong> Moved design from Figma into the production codebase, cutting developer time on smaller features from 1&ndash;2 days to about an hour; got both Figma-only designers coding with AI and pushed for a code-first design system.",
      "<strong>Owned my features end to end like a product manager.</strong> Clinic visits and discovery, scoping the MVP, beta testing with clinics, then shipping my own pull requests and rolling out to every clinic."
    ]
  },
  {
    "title": "Senior Product Designer",
    "dates": "Feb 2022 &ndash; Aug 2025",
    "company": "FIXR",
    "location": "London / Hybrid &middot; incl. freelance 2025",
    "points": [
      "<strong>Designed Timed Entry, a deciding factor for 30% of high-revenue prospects switching to FIXR.</strong> Led end-to-end UX; it became a major sales driver and opened up museums, exhibitions and attractions.",
      "<strong>Helped win enterprise organisers worth &pound;100k+ a year on average.</strong> Designed solutions tailored to each prospect&rsquo;s needs, winning clients from providers like Ticketmaster.",
      "<strong>Made onboarding self-serve for all small and medium organisers.</strong> Freed the sales team to focus on large accounts.",
      "<strong>Helped FIXR land larger clients and grow revenue.</strong> Designed across the full product (event creation, checkout, scanning app, dashboards) and its design system."
    ]
  },
  {
    "title": "Product Designer",
    "dates": "Jan 2025 &ndash; Apr 2025",
    "company": "H4 Technologies",
    "location": "Saudi Arabia / Remote &middot; Freelance",
    "points": [
      "<strong>Redesigned the core dashboard for an AI-powered connected screen advertising platform.</strong> It uses computer vision to track how ads on screens in everyday venues perform.",
      "<strong>Found and fixed the key friction points.</strong> Ran UX audits and stakeholder interviews, then reworked the dashboard&rsquo;s task structure and visual hierarchy.",
      "<strong>Shaped a regionally targeted platform.</strong> Researched user behaviour in the local market and connected screen advertising."
    ]
  },
  {
    "title": "Product Designer",
    "dates": "Jul 2021 &ndash; Feb 2022",
    "company": "AMBIO-N (CircularSource)",
    "location": "London &middot; Contract",
    "points": [
      "<strong>Helped buyers find relevant materials 3x faster.</strong> Redesigned search and filtering for a sustainable materials marketplace.",
      "<strong>Made every listing&rsquo;s environmental impact traceable.</strong> Carbon footprint, origin and circularity on every material, and one design system for the marketplace and marketing website.",
      "<strong>Designed the investor deck that helped raise &pound;1.5M.</strong> Plus a modular system of 50+ slides for client pitches."
    ]
  },
  {
    "title": "Product Designer",
    "dates": "Jan 2021 &ndash; Jul 2021",
    "company": "Kuula TV",
    "location": "London &middot; Contract",
    "points": [
      "<strong>Laid the groundwork for the brand and design system.</strong> For an online teaching platform and its white-label partner sites.",
      "<strong>Teachers uploading from their phones.</strong> Redesigned uploads and the content library mobile-first, tested with teachers.",
      "<strong>Pitch decks that won partners.</strong> Used to bring partners on board and to raise money."
    ]
  },
  {
    "title": "Product Designer",
    "dates": "Jul 2017 &ndash; Jun 2020",
    "company": "The Collective",
    "location": "London &middot; Full-time",
    "points": [
      "<strong>Sole product designer through rapid growth.</strong> The number of residents doubled each year.",
      "<strong>Got new staff up to speed with almost no training.</strong> Redesigned the internal operations platform: check-in, room allocation, occupancy and pricing.",
      "<strong>Moved the whole community of around 700 residents off Facebook.</strong> Designed the resident app, plus a self-service member account and the marketing website.",
      "<strong>Designed Acquire, a land acquisition tool.</strong> Plus occupancy dashboards with the innovation lab, all on one shared design system."
    ]
  },
  {
    "title": "Product Designer",
    "dates": "May 2016 &ndash; Jun 2016",
    "company": "Maxus",
    "location": "London &middot; Contract",
    "points": [
      "<strong>UX/UI design and QA of data analytics platforms.</strong> For L&rsquo;Or&eacute;al brands and BT."
    ]
  },
  {
    "title": "Graphic Designer",
    "dates": "Feb 2016 &ndash; May 2016",
    "company": "TMW Unlimited",
    "location": "London &middot; Contract",
    "points": [
      "<strong>Website design and artworking for Sony Mobile.</strong> Plus print and campaign work for Canon, HSBC and Infinit."
    ]
  },
  {
    "title": "Product Designer",
    "dates": "Mar 2015 &ndash; Feb 2016",
    "company": "Breezie",
    "location": "London &middot; Full-time",
    "points": [
      "<strong>90% of testers preferred it to a standard tablet.</strong> Co-led the redesign of an accessible Android tablet for older and disabled people, tested with 100+ participants; reported ease of use rose 60%.",
      "<strong>Helped grow sales 4x.</strong> Designed the family control panel, software for US retirement communities with Samsung SmartThings, and the packaging and guides."
    ]
  },
  {
    "title": "UI Designer",
    "dates": "Mar 2014 &ndash; Mar 2015",
    "company": "Fabric Worldwide",
    "location": "London &middot; Full-time",
    "points": [
      "<strong>Designed new features and a major redesign of FabricOS.</strong> A marketing analytics platform tracking big brands&rsquo; web traffic, SEO, ads and social, with interactive charts that work on touch as well as mouse.",
      "<strong>Helped design the UX of the new KFC UK website.</strong> And designed and built microsites and campaign sign-up pages for brands including Heineken."
    ]
  },
  {
    "title": "Product &amp; Visual Designer",
    "dates": "Mar 2009 &ndash; Feb 2014",
    "company": "QD Design",
    "location": "Maidstone &middot; Full-time",
    "points": [
      "<strong>Revenue grew 2.3x.</strong> Replaced a brochure website with a WooCommerce shop and later a premium redesign.",
      "<strong>Designed the system the whole business ran on.</strong> Stock, orders, invoices, contacts, factory orders and quality control, replacing dozens of spreadsheets.",
      "<strong>Designed furniture and the brand.</strong> Shot and edited product photography, and led the rebrand, catalogues, adverts and email campaigns."
    ]
  }
];
export const recentJobs = 2;

export const skills: { label: string; items: string }[] = [
  {
    "label": "Design",
    "items": "Product &amp; UX/UI design, design systems, prototyping, user research &amp; discovery, interaction design, workflow design, AI-assisted features"
  },
  {
    "label": "Product",
    "items": "End-to-end feature ownership, scoping &amp; MVP definition, customer discovery &amp; site visits, beta testing, release &amp; rollout"
  },
  {
    "label": "Engineering",
    "items": "React, Next.js, TypeScript, HTML/CSS, Tailwind, Ruby on Rails (Phlex), WordPress, InstantDB"
  },
  {
    "label": "Data",
    "items": "Data cleaning &amp; wrangling, regex, spreadsheet modelling, analysis &amp; charting"
  },
  {
    "label": "Tools",
    "items": "Figma, Linear, GitHub, Git, Claude Code"
  },
  {
    "label": "Domains",
    "items": "B2B &amp; B2B2C SaaS, healthtech, regulated &amp; clinical software, multi-jurisdiction compliance, ticketing"
  }
];

// The web CV's skills as tags: everything above, split into single skills, plus the tags from every case
// study and side project. The PDFs keep the shorter `skills` lists above.
export const skillTags: { label: string; tags: string[] }[] = [
  { label: "Design", tags: ["Product design", "UX design", "UI design", "Interaction design", "Design systems", "Prototyping", "Rapid prototyping", "Workflow design", "Dashboard design", "Data visualisation", "Information design", "Mobile-first design", "Touch UI", "Accessibility", "Checkout design", "Marketplace design", "Search and filtering", "Service design", "White-label", "AI-assisted design", "AI-assisted features"] },
  { label: "Research", tags: ["User research", "Discovery", "Customer discovery", "Site visits", "Stakeholder interviews", "Usability testing", "UX audits"] },
  { label: "Product", tags: ["Product management", "Feature ownership", "Scoping", "MVP definition", "Beta testing", "Release and rollout", "Project management", "B2B SaaS", "Regulated software"] },
  { label: "Brand and print", tags: ["Branding", "Logo design", "Presentation design", "Campaign design", "Web design", "Print", "Packaging", "Email marketing", "Product photography", "Video", "Furniture design"] },
  { label: "Engineering", tags: ["React", "Next.js", "TypeScript", "JavaScript", "Node.js", "HTML", "CSS", "Tailwind", "Three.js", "WebSockets", "Web Audio", "Ruby on Rails", "Phlex", "WordPress", "InstantDB", "Database design", "Python", "Qt", "PySide6", "PyQt6", "GTK4", "Rust", "C++", "Lua", "Chrome extensions", "Desktop apps", "CLI", "Open source"] },
  { label: "Games and 3D", tags: ["Game design", "Godot", "GDScript", "Physics", "Simulation", "Procedural generation", "Shaders", "Character animation", "Multiplayer", "Game modding", "Reverse engineering"] },
  { label: "Data", tags: ["Data cleaning", "Data wrangling", "Regex", "Spreadsheet modelling", "Analysis", "Charting"] },
  { label: "Tools", tags: ["Figma", "Linear", "GitHub", "Git", "Claude Code", "Blender", "FFmpeg", "ImageMagick", "Linux", "KDE Plasma", "Self-hosting"] },
];

export const education = {
  "degree": "BA (Hons) Graphic Design &mdash; First Class",
  "school": "Canterbury Christ Church University",
  "years": "2010&ndash;2013"
};
