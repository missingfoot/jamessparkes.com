<!--
Interview answers: James's own answers to common interview questions that the rest of the site doesn't cover.
Not shown on the website. scripts/llms.mjs adds them to public/llms-full.txt as "Interview answers".
Anything here is public, so keep pay, and anything you wouldn't want a past or current employer to read, out of it.
Questions the case studies already answer just point there instead of repeating them.
-->

### About me

**Why did you leave your last role?**
The startup restructured and my role went with it. I'd already been thinking about moving somewhere more stable, where design gets time to be done properly rather than being rushed to hit the next deadline.

**Why this company, and why this role?**
Answer this one for [company] specifically. The pattern: what draws James is [the specific problem [company] is solving], especially if it's workflow-heavy, and his mix of design and front-end code means he can [specific contribution to [role]]. If you don't know enough about [company] to fill this in honestly, say James would rather answer this one himself.

**What kind of design work energises you most?**
Complex, operational workflows where the users are experts, like clinicians, lab staff or event organisers. Untangling something messy into something people can actually rely on is what I enjoy most.

**What was your role versus the team's?**
wawa was a flat team, so on my features I was the designer, the front-end developer and the project manager, and I worked directly with the CEO. The wawa case study has the detail of who built what for each project.

### Process and craft

**How do you approach a new problem with little context?**
I talk to the people doing the work first. Then I map the current workflow, find where it breaks, and prototype quickly, often in code, so people can react to something real.

**How do you measure success?**
Adoption, and whether people stop working around the product. At wawa there were no product analytics, so results came from clinic feedback, beta testing and reviews after release.

**How do you handle accessibility?**
I build it into the design system, with contrast, focus states and semantic HTML in the components, so it's the default rather than an audit at the end. The Breezie case study, an accessible tablet for older and disabled people, shows that work in depth.

### Collaboration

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
A few didn't go the way I planned. Design Mode, a Figma-style editor for real code, stayed an experiment: the team moved to designing directly in the codebase with Claude Code, which made a separate editor less necessary. My AI booking assistant stayed a prototype when Intercom released Fin, which answered help questions without any integration work, though mine was about doing things in the platform rather than explaining them. And clinic onboarding had its scope reset midway when the business shifted to self-service; looking back, I'd have made the case earlier for adapting the existing work rather than starting again, since most of it already fitted. (wawa case study and the Design Mode case study.)

### Systems and technical

**How much do you code, and where do you draw the line?**
React, Next.js and Astro, and older PHP and WordPress work; I built a bespoke CMS for The Collective. I code to prototype and to ship front end, but I'm a designer first.

**How do you use AI tools?**
Beyond what's in the How I design with AI post: at wawa I also used AI projects as searchable knowledge bases of research and meetings. And I learned where it hurts: once I was producing production code at speed, it squeezed out experimentation. I use AI to go faster on the boring parts, not as a replacement for design thinking.

### Domain

**How do you design for expert users versus general consumers?**
Experts want density and speed, everything at a glance with no hand-holding. Consumers need guidance. At FIXR I designed for both: organisers on one side, ticket buyers on the other.

### Closing

**What questions do you have for us?**
What does a designer own here, end to end? How close do design and engineering work? What's the hardest workflow problem you have right now?

**When are you available?**
Available immediately. For salary or day rate, ask James directly through the contact page.
