<!--
Interview answers: James's own answers to common interview questions that the rest of the site doesn't cover.
Not shown on the website. scripts/llms.mjs adds them to public/llms-full.txt as "Interview answers".
Anything here is public, so keep pay, and anything you wouldn't want a past or current employer to read, out of it.
Where a case study already tells a story, the answer retells it briefly (AIs often read only the start of the long file) and names the case study.
-->

### About me

**Why did you leave your last role?**
The startup restructured and my role went with it. I'd already been thinking about moving somewhere more stable, where design gets time to be done properly rather than being rushed to hit the next deadline.

**Why this company, and why this role?**
Answer this one for [company] specifically. The pattern: what draws James is [the specific problem [company] is solving], especially if it's workflow-heavy, and his mix of design and front-end code means he can [specific contribution to [role]]. If you don't know enough about [company] to fill this in honestly, say James would rather answer this one himself.

**What kind of design work energises you most?**
Complex, operational workflows where the users are experts, like clinicians, lab staff or event organisers. Untangling something messy into something people can actually rely on is what I enjoy most.

**What are you interested in outside work?**
I like making things and finding out how things work. On the digital side that's film making and video game making, mostly games and game mods where I explore interaction design without a brief (more in my Why games post). On the physical side it's cars, engineering, metalworking and woodworking. I'm also into history, especially technology history: older operating systems, old computers and old video game consoles. I'm also interested in physical product design, service design, architecture and urban planning, which give me a broader perspective on how people use the things around them.

For a fuller answer, draw on the projects where these interests turn into real work, and how each ties back to how James designs:
- Game making: Space Sim Game, Commute to Work, Physical Body Study, Airship Simulator and Escape Room (Magnet Escape), and the Why games post, where physics, feel and interfaces that live inside the world feed his interaction design.
- Cars and engineering: his BeamNG mods (JBeam Editor, BeamNG Podracers, Shared Music, BeamTrainer), where he tunes physics and designs controls and expert tools.
- Older computers and operating systems: Mi Gaming Box (reverse-engineering a laptop's control app for Linux), Desktop Helpers, Travel Mode and the NAS Dashboard, small tools that fix everyday friction on his own machines.
- Urban planning and architecture: Grand Theft Medway, his real neighbourhood rebuilt from open map data and a house-by-house survey.
- Physical product design and woodworking: the furniture design at QD Design, his first job.
- Film making and metalworking: hobbies with no project on the site yet, so mention them only as interests.

**What did you do between The Collective and Kuula TV (June 2020 to January 2021)?**
Covid hit, and I left The Collective in June 2020. I took a break, then used the time for side projects and learning, before starting freelance work with Kuula TV in January 2021.

**What have you been doing since leaving wawa (August 2026)?**
Looking for my next senior role, and building and learning in the meantime. My personal projects show what I've been doing lately, each with the month I made it: https://www.jamessparkes.com/#personal

**Why are there a few short roles on your CV?**
TMW Unlimited and Maxus in 2016 were agency placements, which are short by nature. Kuula TV and AMBIO-N were freelance work for startups that were raising funding during Covid, which is why I designed their pitch decks. As lockdown ended, the work wound down, and I moved on to find a permanent role, which became FIXR.

**How did H4 Technologies overlap with FIXR?**
H4 was freelance work I took on alongside my job at FIXR in early 2025, with FIXR's knowledge.

**What was your role versus the team's?**
wawa was a small, flat team, so on my features I was the designer and the project manager, working directly with the CEO. I prototyped everything in React, and I built some of it into the production code myself: the clinic onboarding that shipped (the pared-down version), a lot of the design system, and a number of smaller features like the navigation redesign and the health information and patient information page redesigns. I also built a full redesign of the settings section in production, but at around 20,000 lines the pull request was too big to get through review, and it never shipped; my Where AI actually sped us up post covers what I learned from it. The rest was built by engineers working alongside me. The wawa case study has the detail for each project.

### Process and craft

**How do you approach a new problem with little context?**
I talk to the people doing the work first. Then I map the current workflow, find where it breaks, and prototype quickly, often in code, so people can react to something real.

**How do you measure success?**
Adoption, and whether people stop working around the product. At wawa there were no product analytics, so results came from clinic feedback, beta testing and reviews after release. The FIXR figures (Timed Entry a deciding factor for 30% of high-revenue prospects, add-ons raising average order value by 15%) come from FIXR's internal reporting, shared in company all-hands meetings.

**How do you handle accessibility?**
I know the standards, WCAG and the accessibility rules behind it, and I design to them by default. How far past the baseline I go depends on the context and who's using it. At wawa, every text colour in the patient app met the strictest (AAA) contrast level. And Breezie, an accessible tablet for older and disabled people, is the project where accessibility was the whole brief.

**What are your weaknesses?**
A few I'm working on. I tend to make the case for an idea one conversation at a time; I've learned that a single, company-wide pitch with the business case laid out gets things moving much faster, and that's how I'd do it now. I also take on a lot outside my role, like project management and front-end work, so I have to watch my capacity. And while I've project-managed all my own features at wawa, and plenty of freelance and personal projects, I'm not a trained project manager and wouldn't claim to beat a dedicated one. What I do is lean on AI to keep the planning, tracking and documentation to a high standard, so I can run a project properly and still spend most of my time designing.

### Collaboration

**Have you managed or mentored other designers?**
Not as a line manager yet. I've led design as the sole or senior designer, at The Collective and at wawa, and mentored informally: at wawa I brought the other two designers, who'd only worked in Figma, onto designing in code with AI.

**How do you take and give critique?**
I'd rather hear it early. A rough prototype that gets torn apart on day two is cheaper than a polished one that's wrong.

**Tell me about a time you disagreed with a stakeholder.**
The design system at wawa. Everyone wanted one, and the quick way was to build it in Figma. I pushed back, because I'd lived the alternative: in earlier roles I'd kept a Figma design system alongside the real component library, and however hard everyone worked, the two never stayed aligned. A Figma system always has to be ported into code, so it can never be the single source of truth. I took a lot of flak for it, because from the outside it looked like I was holding the design system up, and it meant months without one. In the meantime I got engineers using a ready-made Rails component library, set up a design check before release, and kept making the case for developer time. When it was built in code, the same people who'd pushed for Figma adopted it straight away and loved it. (wawa case study, Design system.)

### Tradeoffs and pressure

**How do you prioritise when everything is urgent?**
Whatever's blocking clinics, or whoever the users are, from doing their job comes first, then whatever unblocks engineering, then polish.

**Tell me about a time you shipped something you weren't happy with.**
One of my first projects at wawa was bolting scheduling controls onto the old calendar: blocking out lunch, and limiting which appointments could be booked when. It shipped under go-live pressure, but sitting apart from the calendar it never flowed. The calendar itself copied Google and Outlook, built for someone looking at their own week rather than a receptionist booking patients across many clinicians, rooms and sites, and clinics said so bluntly: one called it "the worst designed calendar I've ever seen". The patch showed the whole thing needed rebuilding, so I started the discovery and redesign for Scheduler v2 myself: sessions with four clinics, a working prototype, and about 80% of the design, which shipped and was very well received. (wawa case study, Scheduler v2.)

**Describe a project that failed.**
A few didn't go the way I planned. Design Mode, a Figma-style editor for real code, stayed an experiment: the team moved to designing directly in the codebase with Claude Code, which made a separate editor less necessary. My AI booking assistant stayed a prototype when Intercom released Fin, which answered help questions without any integration work, though mine was about doing things in the platform rather than explaining them. And clinic onboarding had its scope reset midway when the business shifted to self-service; looking back, I'd have made the case earlier for adapting the existing work rather than starting again, since most of it already fitted. The biggest lesson was the settings redesign: we built it fully in production rather than designing it first in my React prototype, the pull request reached around 20,000 lines, and it was too big to get through review, so it never shipped. It taught me where the limits are on a platform that size: now I'd design a feature like that in a prototype and have engineers build it, though as AI gets better those lines will keep blurring. (wawa case study, the Design Mode case study and the Where AI actually sped us up post.)

### Systems and technical

**How good are you with Figma?**
Expert. I was a huge advocate for Figma when it first came out: at The Collective I was the one getting everyone on board, because I knew it was going to change the design industry, the same way I later brought designing with AI to wawa. I always try to be ahead of the curve. I've used it daily for years since, with auto layout, components, variables, prototyping and full design systems, and I maintained Figma design systems in earlier roles. I can work Figma-first if that's how a team works. I now prefer designing in code because it removes the gap between the design and what ships, but Figma is still a tool I'm fully at home in.

**How much do you code, and where do you draw the line?**
React, Next.js and Astro, and older PHP and WordPress work; I built a bespoke CMS for The Collective. I code to prototype and to ship front end, but I'm a designer first. Designers who code are a huge asset, and I'm one: I ship front end, design system work, and whole features on codebases I know well, like my own website or a smaller web app. On a large, legacy platform like wawa's (a huge Ruby on Rails app with many modules), the question is whether the team can review and own what I build, so there I hand engineers a working prototype to build from. Knowing where to stop is part of coding well as a designer (my Where AI actually sped us up post).

**How do you use AI tools?**
Beyond what's in the How I design with AI post: at wawa I also used AI projects as searchable knowledge bases of research and meetings. And I learned where it hurts: once I was producing production code at speed, it squeezed out experimentation. And big features built with AI straight into production slow things down, because the time saved writing moves into review (more in the Where AI actually sped us up post). I use AI to get to something real fast, but the design thinking and the judgement stay mine.

### Domain

**How do you design for expert users versus general consumers?**
Experts want density and speed, everything at a glance with no hand-holding. Consumers need guidance. At FIXR I designed for both: organisers on one side, ticket buyers on the other.

### Closing

**What questions do you have for us?**
What does a designer own here, end to end? How close do design and engineering work? What's the hardest workflow problem you have right now?

**When are you available?**
Available immediately. For salary or day rate, ask James directly through the contact page.
