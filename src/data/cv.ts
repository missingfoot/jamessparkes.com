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
      "<strong>Cut referral handling from 20&ndash;40 minutes per patient to a minute or two of checking</strong>, saving hours of admin a day and letting clinics shrink referral teams (one went from four staff to one), via a referral system with AI-assisted auto-ingestion.",
      "<strong>Removed manual checking and data re-entry from regulatory reporting</strong> across four regulators (PRISM, BORN, SART, ANZARD) with one model that adapts to any country and validates data upfront.",
      "<strong>Greatly reduced admin and repeated data entry for every clinic</strong> with one questionnaire builder whose answers feed straight into the clinical system, rolled out to all clinics seamlessly.",
      "<strong>Helped sign three large clinics that were waiting on it</strong> by designing wawa&rsquo;s first treatment planning system, which also simplified billing and stim sheets: standard templates cover 99% of cases and adapt easily for the tricky 1%.",
      "<strong>Moved clinic setup from multi-day, in-person training towards self-serve</strong> with a guided setup flow, chosen at the company all-hands as the template for all future implementations.",
      "<strong>Cut extending a medication from about five minutes to one drag</strong>, saving staff up to an hour or two on busy days; one of many fixes cutting time for doctors, nurses and admin across workflows.",
      "<strong>Brought designing with AI to wawa early</strong>, moving design from Figma into the production codebase to <strong>cut developer time on smaller features from 1&ndash;2 days to around an hour</strong>, got both Figma-only designers coding with AI, and pushed for a code-first design system shared by designers and developers.",
      "<strong>Owned my features end to end like a product manager</strong>: clinic visits and discovery, scoping the MVP, beta testing with clinics, then shipping my own pull requests and rolling out to every clinic."
    ]
  },
  {
    "title": "Senior Product Designer",
    "dates": "Feb 2022 &ndash; Aug 2025",
    "company": "FIXR",
    "location": "London / Hybrid &middot; incl. freelance 2025",
    "points": [
      "<strong>Cited by 30% of high-revenue prospects as a deciding factor in switching to FIXR</strong>: led end-to-end UX for Timed Entry, which became a major sales driver.",
      "Designed solutions tailored to each prospect&rsquo;s needs that <strong>helped win enterprise organisers worth &pound;100k+ a year on average</strong> away from providers like Ticketmaster, opening up new verticals (museums, exhibitions, visitor attractions).",
      "<strong>Made onboarding self-serve for all small and medium organisers</strong>, freeing the sales team to focus on large accounts.",
      "<strong>Helped FIXR land larger clients and grow revenue</strong> by designing across the full product (event creation, checkout, scanning app, dashboards) and its design system."
    ]
  },
  {
    "title": "Product Designer",
    "dates": "Jan 2025 &ndash; Apr 2025",
    "company": "H4 Technologies",
    "location": "Saudi Arabia / Remote &middot; Freelance",
    "points": [
      "Redesigned the core dashboard for an AI-powered ad platform that uses computer vision to track real-world campaign performance.",
      "Ran UX audits and stakeholder interviews to find the key friction points, then reworked the dashboard&rsquo;s task structure and visual hierarchy.",
      "Researched user behaviour in the local market and outdoor advertising space to shape a regionally targeted platform."
    ]
  },
  {
    "title": "Product Designer",
    "dates": "Jul 2021 &ndash; Feb 2022",
    "company": "AMBIO-N (CircularSource)",
    "location": "London &middot; Contract",
    "points": [
      "Redesigned search and filtering for a sustainable materials marketplace, <strong>helping buyers find relevant materials 3x faster</strong>.",
      "Made traceable sustainability data (carbon footprint, origin, circularity) visible on every listing, and built one design system for the marketplace and marketing website.",
      "Designed the investor deck that <strong>helped raise &pound;1.5M</strong>, and a modular system of 50+ slides for client pitches."
    ]
  },
  {
    "title": "Product Designer",
    "dates": "Jan 2021 &ndash; Jul 2021",
    "company": "Kuula TV",
    "location": "London &middot; Contract",
    "points": [
      "Defined the visual identity and a white-label design system for an online teaching platform and its partner sites.",
      "Redesigned teachers&rsquo; uploads mobile-first: <strong>5x more uploads, 80% from phones, and 40% more daily active use</strong> after the relaunch.",
      "Designed partnership pitch decks that <strong>helped the platform grow 300%</strong>."
    ]
  },
  {
    "title": "Product Designer",
    "dates": "Jul 2017 &ndash; Jun 2020",
    "company": "The Collective",
    "location": "London &middot; Full-time",
    "points": [
      "Sole product designer through rapid growth, as the number of residents doubled each year.",
      "Redesigned the internal operations platform (check-in, room allocation, occupancy and pricing), <strong>getting new staff up to speed 40% faster</strong>.",
      "Designed the resident app that <strong>moved the whole community of around 700 residents off Facebook</strong>, plus a self-service member account and the marketing website.",
      "Designed Acquire, a land acquisition tool, and occupancy dashboards with the innovation lab, on one shared design system."
    ]
  },
  {
    "title": "Product Designer",
    "dates": "May 2016 &ndash; Jun 2016",
    "company": "Maxus",
    "location": "London &middot; Contract",
    "points": [
      "UX/UI design and QA of data analytics platforms for L&rsquo;Or&eacute;al brands and BT."
    ]
  },
  {
    "title": "Graphic Designer",
    "dates": "Feb 2016 &ndash; May 2016",
    "company": "TMW Unlimited",
    "location": "London &middot; Contract",
    "points": [
      "UX/UI website design and artworking for Sony Mobile, plus print and campaign work for Canon, HSBC and Infinit."
    ]
  },
  {
    "title": "Product Designer",
    "dates": "Mar 2015 &ndash; Feb 2016",
    "company": "Breezie",
    "location": "London &middot; Full-time",
    "points": [
      "Co-led the redesign of an accessible Android tablet for older and disabled people, tested with 100+ participants: <strong>90% preferred it to a standard tablet</strong>, and reported ease of use rose 60%.",
      "Designed the family control panel, a Samsung SmartThings dashboard for care homes, and packaging and guides that <strong>helped grow sales 4x</strong>."
    ]
  },
  {
    "title": "UI Designer",
    "dates": "Mar 2014 &ndash; Mar 2015",
    "company": "Fabric Worldwide",
    "location": "London &middot; Full-time",
    "points": [
      "Designed new features and a major redesign of FabricOS, a marketing analytics platform tracking big brands&rsquo; web traffic, SEO, ads and social, including interactive charts that worked on touch as well as mouse.",
      "Helped design the UX of the new KFC UK website, and designed and built microsites and campaign sign-up pages for brands including Heineken."
    ]
  },
  {
    "title": "Product &amp; Visual Designer",
    "dates": "Mar 2009 &ndash; Feb 2014",
    "company": "QD Design",
    "location": "Maidstone &middot; Full-time",
    "points": [
      "Replaced a brochure website with a WooCommerce shop and later a premium redesign, <strong>as revenue grew 2.3x</strong>.",
      "Designed the system the whole business ran on (stock, orders, invoices, contacts, factory orders and quality control), replacing dozens of spreadsheets.",
      "Designed furniture, shot and edited product photography, and led the rebrand, catalogues, adverts and email campaigns."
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

export const education = {
  "degree": "BA (Hons) Graphic Design &mdash; First Class",
  "school": "Canterbury Christ Church University",
  "years": "2010&ndash;2013"
};
