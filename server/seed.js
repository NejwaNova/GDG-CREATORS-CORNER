export const THEMES = [
  {
    id: 'things-i-wish-i-knew',
    label: 'Things I Wish I Knew',
    weekCycle: 1,
    shortDesc: 'What the guest would tell their beginner self.',
    color: 'blue',
  },
  {
    id: 'lessons-from-the-community',
    label: 'Lessons From the Community',
    weekCycle: 2,
    shortDesc: "What they've learned from the people around them.",
    color: 'green',
  },
  {
    id: 'beyond-the-screen',
    label: 'Beyond the Screen',
    weekCycle: 3,
    shortDesc: 'Life, habits, and growth outside of coding.',
    color: 'yellow',
  },
  {
    id: 'community-builders-corner',
    label: "Community Builders' Corner",
    weekCycle: 4,
    shortDesc: 'How to start, run, and grow communities.',
    color: 'red',
  },
];

export const SEED_STORIES = [
  {
    id: 'seed-week-01',
    slug: 'dawit-tadesse-insa-summer-camp-to-engineer',
    weekNumber: 1,
    theme: 'things-i-wish-i-knew',
    topic: 'From Summer Camp Curiosity to Shipping Production Systems at INSA',
    excerpt:
      'Joining INSA through its summer camp, overcoming imposter syndrome as an AASTU student, and practical rules for winning campus hackathons.',
    guestName: 'Dawit Tadesse',
    guestRole: 'Software Engineer at INSA & Tech Telegram Creator',
    telegramHandle: '@dawit_builds',
    profileImage: '',
    socials: {
      telegram: 'https://t.me/dawit_builds',
      github: 'https://github.com',
      linkedin: '',
      website: '',
    },
    intro:
      'Dawit started out sharing concise debugging notes and backend diagrams on Telegram while studying at AASTU. After joining INSA through its summer camp program, he stayed on as a software engineer. In our debut Community Voices issue, he shares what he wishes he knew in his first year—plus how his teams approach hackathons.',
    qa: [
      {
        id: 'q1',
        question: 'What is the one thing you wish you knew before attending your first tech camp or internship?',
        answer:
          'You do not need to know the entire stack before showing up. When I joined the INSA summer camp, I worried that everyone else already understood production security and distributed systems. In reality, mentors look for people who ask sharp questions, document what broke, and show up reliably every morning. Curiosity beats memorized syntax every single time.',
      },
      {
        id: 'q2',
        question: 'How did the INSA summer camp transition into working there full-time as a software engineer?',
        answer:
          'Treat every camp project like someone will maintain it next semester. Instead of stopping once the demo worked, I wrote clean READMEs, added basic tests, and volunteered to help teammates debug integration issues. By the end of the summer, the engineering team already trusted how I worked under deadlines.',
      },
      {
        id: 'q3',
        question: 'Practical question: What actually wins a 48-hour hackathon?',
        answer:
          'Three things: scope ruthlessly, build one end-to-end flow that genuinely works live, and rehearse the 3-minute pitch twice before judging. Most teams lose in the last four hours trying to bolt on a fourth feature instead of polishing the core problem they promised to solve.',
      },
    ],
    takeaways: [
      'Show up with curiosity and clear notes—do not wait until you feel "ready".',
      'Write documentation and clean handoffs even on short summer camp projects.',
      'In hackathons, one working live flow + crisp problem framing beats 10 half-built screens.',
    ],
    publishedAt: '2026-10-05',
    status: 'published',
    createdAt: '2026-10-05T09:00:00.000Z',
    updatedAt: '2026-10-05T09:00:00.000Z',
  },
  {
    id: 'seed-week-02',
    slug: 'selamawit-bekele-learning-in-public',
    weekNumber: 2,
    theme: 'lessons-from-the-community',
    topic: 'How Peer Code Reviews & Telegram Channels Accelerated My Growth',
    excerpt:
      'Why sharing half-baked notes on Telegram invited better mentors, sharper feedback, and lasting friendships across AASTU.',
    guestName: 'Selamawit Bekele',
    guestRole: 'Frontend Developer & Design Systems Writer',
    telegramHandle: '@selam_pixels',
    profileImage: '',
    socials: {
      telegram: 'https://t.me/selam_pixels',
      github: '',
      linkedin: 'https://linkedin.com',
      website: '',
    },
    intro:
      'Selamawit runs one of the most helpful UI/frontend Telegram channels among AASTU students. She credits nearly every leap in her engineering skill to learning alongside peers rather than grinding silently alone.',
    qa: [
      {
        id: 'q1',
        question: 'What is the biggest lesson you learned from the developer community around you?',
        answer:
          'Sharing what you just learned today is never "too basic." The post I almost deleted because I thought everyone already knew CSS Grid became my most-forwarded thread—and sparked three senior devs to DM me accessibility resources I still use at work.',
      },
      {
        id: 'q2',
        question: 'How do you handle asking for help in community groups without getting stuck in tutorial loops?',
        answer:
          'Bring your minimal reproduction and what you already tried. When you write a clear question in a group chat, you respect people’s time and usually get an architectural insight, not just a copy-paste snippet.',
      },
    ],
    takeaways: [
      'Teach one step behind where you are—beginners often explain things clearest to other beginners.',
      'Ask structured questions with context, expected output, and what you tested.',
    ],
    publishedAt: '2026-10-12',
    status: 'published',
    createdAt: '2026-10-12T09:00:00.000Z',
    updatedAt: '2026-10-12T09:00:00.000Z',
  },
  {
    id: 'seed-week-03',
    slug: 'yonas-hailu-avoiding-semester-burnout',
    weekNumber: 3,
    theme: 'beyond-the-screen',
    topic: 'Protecting Deep Focus, Sleep, and Sanity During Exam & Project Crunch',
    excerpt:
      'Why stepping away from the keyboard, keeping non-tech hobbies, and setting hard cutoff hours made him a stronger engineer.',
    guestName: 'Yonas Hailu',
    guestRole: 'Mobile Engineer & Tech Storyteller',
    telegramHandle: '@yonas_notes',
    profileImage: '',
    socials: {
      telegram: 'https://t.me/yonas_notes',
      github: 'https://github.com',
      linkedin: '',
      website: '',
    },
    intro:
      'Between coursework, side projects, and freelance deadlines, burnout hits campus developers quietly. Yonas reflects on habits outside of coding that keep his output sustainable across an entire semester.',
    qa: [
      {
        id: 'q1',
        question: 'What habit outside of coding has had the biggest impact on your engineering work?',
        answer:
          'Taking an actual 40-minute walk around campus with zero podcasts or phone screens whenever I hit a wall on a bug. Nine times out of ten, the root cause clicks five minutes after I stop staring at the stack trace.',
      },
      {
        id: 'q2',
        question: 'How do you balance Telegram content creation with university exams and work?',
        answer:
          'Batch writing on Saturday mornings and keeping posts honest and short. You do not owe the internet a daily essay—consistency over six months matters way more than burning out in week three.',
      },
    ],
    takeaways: [
      'Step away from the screen when stuck—fatigue disguises simple bugs as impossible ones.',
      'Sustainable weekly consistency beats intense 2-week sprints followed by silence.',
    ],
    publishedAt: '2026-10-19',
    status: 'published',
    createdAt: '2026-10-19T09:00:00.000Z',
    updatedAt: '2026-10-19T09:00:00.000Z',
  },
  {
    id: 'seed-week-04',
    slug: 'kirubel-alemayehu-building-student-communities',
    weekNumber: 4,
    theme: 'community-builders-corner',
    topic: 'Putting Community First: Turning Passive Followers into Active Builders',
    excerpt:
      'Behind the GDG AASTU community-first mindset—why spotlighting creators matters more than broadcasting generic announcements.',
    guestName: 'Kirubel Alemayehu',
    guestRole: 'Community Organizer & GDG AASTU Lead',
    telegramHandle: '@kirubel_community',
    profileImage: '',
    socials: {
      telegram: 'https://t.me/kirubel_community',
      github: '',
      linkedin: 'https://linkedin.com',
      website: '',
    },
    intro:
      'When Kirubel emphasized that this year’s GDG AASTU theme is community, it sparked the shift toward The Creator’s Corner. Here he shares practical lessons on building student spaces where people genuinely participate.',
    qa: [
      {
        id: 'q1',
        question: 'What separates a real tech community from just an announcement channel?',
        answer:
          'Recognition and dialogue. If only organizers speak, you have a broadcast tower, not a community. The moment you hand the mic to students and local builders who are already helping peers, members see themselves in the story and start contributing too.',
      },
      {
        id: 'q2',
        question: 'What advice would you give someone starting a campus club or Telegram tech circle from scratch?',
        answer:
          'Start small and keep your rhythm sacred. Ten engaged people showing up every single week will build more momentum than a 300-person hype event that vanishes for three months afterward.',
      },
    ],
    takeaways: [
      'Spotlight members doing real work—let the community become the author of the series.',
      'Consistency and shared ownership outlast one-off hype events.',
    ],
    publishedAt: '2026-10-26',
    status: 'published',
    createdAt: '2026-10-26T09:00:00.000Z',
    updatedAt: '2026-10-26T09:00:00.000Z',
  },
];

