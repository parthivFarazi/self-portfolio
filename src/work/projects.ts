import pongBooking from '../../images-webp/pongBaseball/gameLog.webp';
import pongLeaderboard from '../../images-webp/pongBaseball/lineupCard.webp';
import pongLive from '../../images-webp/pongBaseball/liveScore.webp';
import qardLanding from '../../images-webp/qard/landingPage.webp';
import qardCard from '../../images-webp/qard/cardInteraction.webp';
import sootheEvening from '../../images-webp/sootheZenGarden/eveningCheckIn.webp';
import sootheMood from '../../images-webp/sootheZenGarden/moodArc.webp';
import sootheMorning from '../../images-webp/sootheZenGarden/morningCheckIn.webp';
import robotFront from '../../images-webp/robot/frontView.webp';
import robotSide from '../../images-webp/robot/sideview.webp';
import robotCircuit from '../../images-webp/robot/circuitDiagram.webp';
import robotAction from '../../images-webp/robot/robotInAction.webp';

export interface WorkLink {
  label: string;
  href: string;
  /** Open in a new tab even though it is on this site (a separate app). */
  newTab?: boolean;
}

export interface WorkImage {
  src: string;
  alt: string;
  caption?: string;
  /** Phone screenshots are tall and sit side by side. */
  tall?: boolean;
  /** Pixel art must stay sharp when scaled. */
  pixelated?: boolean;
}

export interface WorkSection {
  heading: string;
  body: string[];
  images?: WorkImage[];
}

/** The picture on a home page card: a screenshot, or a plain tile of type. */
export type WorkVisual =
  | { kind: 'image'; src: string; alt: string; tall?: boolean; pixelated?: boolean }
  | { kind: 'tile'; big: string; small: string; tone: 'ink' | 'blue' | 'green' | 'rust' };

export interface WorkProject {
  slug: string;
  name: string;
  year: string;
  /** My role, in a few words. */
  role: string;
  /** One or two sentences for the home page card. */
  pitch: string;
  /** The opening paragraph of the project's own page. */
  lede: string;
  skills: string[];
  visual: WorkVisual;
  actions: WorkLink[];
  sections: WorkSection[];
}

export const PROJECTS: WorkProject[] = [
  {
    slug: 'pong-baseball',
    name: 'Pong Baseball Scorekeeping',
    year: '2025',
    role: 'Solo project',
    pitch:
      'My friends scored their house game on paper for years. I turned its unwritten rules into an app that scores a game from one button press per play.',
    lede: 'A scorekeeping app for a house game my friends had been scoring on paper for years. I built it alone, and more than 70 people used it.',
    skills: ['React Native', 'TypeScript', 'Supabase', 'Rules engine'],
    visual: {
      kind: 'image',
      src: '/home/pong-baseball.jpg',
      alt: 'The Pong Baseball welcome screen, with a gold diamond emblem on dark navy',
    },
    actions: [{ label: 'Open the app', href: '/pong-baseball/', newTab: true }],
    sections: [
      {
        heading: 'The problem',
        body: [
          'My friends play a house game that mixes pong with baseball. It had been played for years before I arrived, and every game was scored by hand in paper baseball scorebooks.',
          'After each game somebody had to type the scorebook up to keep the stats. That took more than two hours a game.',
        ],
      },
      {
        heading: 'What I built',
        body: [
          'A phone app where the scorer presses one button for each play. The app works out everything else: strikes, outs, where every runner ends up, the score and each player\'s stats.',
          'It shows live stats during a game and a leaderboard across games, and it has a calendar for booking the table. Every button press can be undone, because scorers make mistakes in the middle of a game.',
          'I built all of it myself: the screens, the scoring logic, the database, sign-in and the App Store release. It is no longer on the App Store, so the version here is the same app running in your browser on an invented league.',
        ],
        images: [
          { src: pongLive, alt: 'The live scoring screen with a diamond, the batter and the play buttons', caption: 'Live scoring', tall: true },
          { src: pongLeaderboard, alt: 'The leaderboard listing invented players and their stats', caption: 'Leaderboard', tall: true },
          { src: pongBooking, alt: 'The table reservations screen with two-hour time blocks', caption: 'Table booking', tall: true },
        ],
      },
      {
        heading: 'The hard part',
        body: [
          'The rules lived in people\'s heads. They are not the rules of baseball, so there was nothing I could copy. I had to write each rule down exactly enough for code to follow it.',
          'Stealing was the hardest, because it has the most moving parts. The player who steals is not always the runner it is for. A runner on base can be busy throwing, so a teammate who is also on base steals for them. The runners move up, and the steal is credited to the teammate who made it.',
          'So the app records a steal as one event that names who stole and who defended, and stores the bases before and after. The scoreboard reads the bases. The stats read the names. Neither has to guess what the other meant.',
        ],
      },
      {
        heading: 'What I learned',
        body: [
          'I learned how to turn rules that people follow without thinking into logic exact enough to run from a button press.',
          'It was also the first product I took from an idea to real users on my own, through design, the app, the database, sign-in and App Store review.',
        ],
      },
    ],
  },
  {
    slug: 'qard',
    name: 'Qard',
    year: '2025',
    role: 'Founding frontend developer',
    pitch:
      'The landing page I designed and built for a fintech startup, around a 3D credit card. It drew more than 200 waitlist sign-ups in its first 30 days.',
    lede: 'The landing page for an early-stage fintech startup. I designed and built it from start to finish, and it drew more than 200 waitlist sign-ups in its first 30 days.',
    skills: ['React', 'Next.js', 'Three.js', 'Web performance'],
    visual: {
      kind: 'image',
      src: qardLanding,
      alt: 'The Qard landing page with a purple 3D credit card across the headline',
    },
    actions: [{ label: 'Open the site', href: '/qard/', newTab: true }],
    sections: [
      {
        heading: 'The problem',
        body: [
          'Qard stores your credit cards and picks the best one for every purchase. Before there was an app to show anyone, the company needed a page that made people want to join the waitlist.',
        ],
      },
      {
        heading: 'What I built',
        body: [
          'I designed and built the landing page in React and TypeScript. Its centrepiece is a 3D credit card, drawn with Three.js, that sits across the headline and stays with you as you scroll.',
          'The original site is offline now. The copy here is the same code with the waitlist form switched off.',
        ],
        images: [
          { src: qardLanding, alt: 'The top of the Qard page, with the 3D card over the headline' },
          { src: qardCard, alt: 'The 3D credit card part of the way through the page' },
        ],
      },
      {
        heading: 'The hard part',
        body: [
          'The 3D card made the page slow. As you scrolled down, the card was meant to fade away, and that fade was where the screen started to stutter.',
          'I stopped fading it. A plain rectangle in the page\'s background colour now covers the card just before the team section. The visitor sees the card disappear either way, but the page no longer slows down to do it.',
          'I also load the 3D code only when it is needed. In my testing, the first page load got 35% faster and the average visit got 40% longer.',
        ],
      },
      {
        heading: 'What I learned',
        body: [
          'I learned to test a page the way a visitor meets it, and to measure before and after a change.',
          'I also learned that the simple fix is often the right one. Nobody can tell a hidden card from a faded one, but everybody can tell a slow page from a fast one.',
        ],
      },
    ],
  },
  {
    slug: 'quote-search',
    name: 'Quote search',
    year: '2025',
    role: 'Machine learning project',
    pitch:
      'A search engine over 493,000 quotes that matches on meaning, not on keywords, and answers in under 100 milliseconds.',
    lede: 'A search engine over 493,000 quotes that finds them by what they mean, and answers in under 100 milliseconds.',
    skills: ['Embeddings', 'FAISS on GPU', 'RAG', 'Slurm cluster'],
    visual: { kind: 'tile', big: '493,000 quotes', small: 'searched by meaning in under 100 ms', tone: 'ink' },
    actions: [{ label: 'View the code on GitHub', href: 'https://github.com/parthivFarazi/embeddingSearchLLM' }],
    sections: [
      {
        heading: 'The problem',
        body: [
          'Keyword search only finds a quote when you remember the words in it. This project searches by meaning instead, so a question finds quotes that share its idea even when they share none of its words.',
        ],
      },
      {
        heading: 'What I built',
        body: [
          'Each quote is turned into a list of 768 numbers by Google\'s EmbeddingGemma-300m model. Quotes that mean similar things end up with similar numbers.',
          'FAISS, running on a GPU, finds the quotes nearest to a query in under 100 milliseconds. Those quotes are then handed to a language model, which answers using them. That last step is called retrieval-augmented generation.',
          'I built the full index of 493,000 quotes in 25 minutes on Georgia Tech\'s PACE GPU cluster, as Slurm batch jobs.',
        ],
      },
      {
        heading: 'The hard part',
        body: [
          'The main decision was where to keep the vectors. The quotes are a fixed collection that hardly ever changes, so I chose FAISS, which is built for fast lookups on data that stays put.',
          'If the data had been changing often I would have used pgvector, which lives inside a Postgres database and takes updates easily but is slower to search.',
          'The other problem was memory. The whole index had to fit on the GPU, so I had to tune how much the job loaded at once.',
        ],
      },
      {
        heading: 'What I learned',
        body: [
          'I learned to choose a tool by how the data behaves: how often it changes, weighed against how fast it has to answer.',
          'I also learned how to run work on a shared GPU cluster, where a job waits in a queue and has to fit the memory it is given.',
        ],
      },
    ],
  },
  {
    slug: 'vini-run',
    name: 'Vini Jr: Run to Goal',
    year: '2025',
    role: 'Class project, rebuilt for this site',
    pitch:
      'A Game Boy Advance game written in C. It is the project where I learned C by building a state machine by hand. You can play it here.',
    lede: 'A Game Boy Advance game written in C. Dribble past the defenders and the goalkeeper to score. It is the project where I learned the fundamentals of C.',
    skills: ['C', 'State machines', 'Low-level graphics'],
    visual: {
      kind: 'image',
      src: '/home/vini-run.png',
      alt: 'The game title screen: a pixel-art footballer in a white number 7 shirt with a ball',
      pixelated: true,
    },
    actions: [
      { label: 'Play the game', href: '/gba-game/', newTab: true },
      { label: 'Original code on GitHub', href: 'https://github.com/parthivFarazi/GameBoyCGame' },
    ],
    sections: [
      {
        heading: 'The idea',
        body: [
          'The Game Boy Advance gives a program almost nothing to lean on. The program writes colours straight into the screen\'s memory and reads the buttons from a fixed address. I built a game on it for my computer organization class at Georgia Tech.',
        ],
      },
      {
        heading: 'What I built',
        body: [
          'The game is a state machine. It is always in exactly one state, such as the title screen, play, a win or a loss. A button press or a collision moves it to another.',
          'I wrote the first version by hand for the class: the states, the movement, the collisions with defenders, the lives and the win and lose screens.',
          'The version you can play here is a later rebuild with new pixel art, five levels, a sprint bar and a goalkeeper. It is a real Game Boy Advance game file, running in an emulator in your browser.',
        ],
        images: [
          { src: '/home/vini-play.png', alt: 'The game in play: a footballer in white dribbles past defenders towards a goal', pixelated: true },
        ],
      },
      {
        heading: 'The hard part',
        body: [
          'The screen is redrawn 60 times a second, and a program should only draw in the short gap between two redraws. Draw at the wrong moment and the picture tears.',
          'So every frame follows the same order: read the buttons, update the state, wait for the gap, then draw. Large pictures are copied with DMA, a feature of the hardware that moves memory faster than a loop can.',
        ],
      },
      {
        heading: 'What I learned',
        body: [
          'This is where I learned the fundamentals of C, and I learned them by using them.',
          'Keeping every state in mind, and seeing how the states interact, taught me to think of a program as a set of states and the moves between them.',
        ],
      },
    ],
  },
  {
    slug: 'soothe',
    name: 'Soothe',
    year: '2025',
    role: 'Class team project',
    pitch:
      'A journaling app for mental health, built by a team for a class. I did much of the testing, and it is where I learned how a software team works.',
    lede: 'A journaling app for mental health that reads the mood of each entry and suggests what to write next. We built it as a team for a class.',
    skills: ['White-box testing', 'Black-box testing', 'Teamwork', 'React Native'],
    visual: {
      kind: 'image',
      src: sootheEvening,
      alt: 'The Soothe journal screen on a phone, listing entries with mood labels',
      tall: true,
    },
    actions: [
      {
        label: 'Watch the demo',
        href: 'https://drive.google.com/file/d/1winoW97BaKeOOl89tJPT9pwWFyx36475/view?usp=drive_link',
      },
    ],
    sections: [
      {
        heading: 'What we built',
        body: [
          'Soothe gives you a prompt each day, reads the mood of what you write and suggests what to write next. It runs on phones, with a FastAPI server, Firebase and GPT-4 behind it.',
        ],
        images: [
          { src: sootheMorning, alt: 'The morning check-in screen', caption: 'Morning check-in', tall: true },
          { src: sootheEvening, alt: 'The evening check-in screen with journal entries', caption: 'Evening check-in', tall: true },
          { src: sootheMood, alt: 'A chart of mood over time', caption: 'Mood over time', tall: true },
        ],
      },
      {
        heading: 'My part',
        body: [
          'I did much of the testing. White-box tests check the code from the inside, one path at a time. Black-box tests check the app from the outside, the way a user meets it, without looking at the code.',
          'The project finished with more than 90% of its code covered by tests, and the tests ran automatically on every change through GitHub Actions.',
        ],
      },
      {
        heading: 'What I learned',
        body: [
          'This was my first time building a product as a software engineer on a team.',
          'It is the class where I learned the detail of working in a team to build an app, and what roles there are to play.',
        ],
      },
    ],
  },
  {
    slug: 'receipt-reader',
    name: 'Receipt reader',
    year: '2024',
    role: 'AI engineer intern at RMAICT',
    pitch:
      'An internship on an R&D team in Kuala Lumpur. I deployed a model that turns photos of receipts into structured data, which cut two hours a week of manual entry.',
    lede: 'A summer internship on the R&D team at RMAICT International in Kuala Lumpur. I worked on a model that reads receipts and invoices so that people do not have to type them in.',
    skills: ['Document AI', 'Fine-tuning', 'Transfer learning', 'Independent debugging'],
    visual: { kind: 'tile', big: 'Receipt in, data out', small: 'fine-tuned on more than 1,000 receipts', tone: 'rust' },
    actions: [],
    sections: [
      {
        heading: 'The problem',
        body: [
          'A team was typing the contents of receipts into a system by hand, every week. The work began with expense receipts and later moved on to other documents. Most of my time went on expenses.',
        ],
      },
      {
        heading: 'What I built',
        body: [
          'I deployed Donut, a document-understanding model, through Hugging Face. It takes a photo of a receipt and returns the fields as structured data. I fine-tuned it on more than 1,000 receipts from an open-source dataset.',
          'Before it was handed over I tested it on many different receipts, over several rounds of tests. It cut the team\'s manual data entry by two hours a week.',
          'I then started extending the model to invoices and other financial documents through transfer learning, which means starting from what the model already knew about receipts. That part was still a work in progress.',
        ],
      },
      {
        heading: 'The hard part',
        body: [
          'The first problem was the layout of a receipt. The model had to learn where things sit on the page, and at first it picked out the wrong numbers.',
          'The second came when I moved on to invoices. I began by giving invoices the same format I had used for receipts, and that broke it, because an invoice is not laid out like a receipt. Invoices needed a format of their own.',
        ],
      },
      {
        heading: 'What I learned',
        body: [
          'This was my first job, and it made me an independent learner. Debugging was far less guided than in a class, and it happened at a much bigger scale.',
          'Working things out by myself was intimidating at first. I learned how to do it, by searching Stack Overflow and asking language models for help.',
        ],
      },
    ],
  },
  {
    slug: 'xgenius',
    name: 'xGenius',
    year: '2025',
    role: 'Team hackathon project',
    pitch:
      'A score for the runs soccer players make without the ball, built at a hackathon on US Soccer Federation tracking data. I led the idea and wrote the algorithm. It is what inspired Vision at UPDT.',
    lede: 'A hackathon project that scores what soccer players do when they do not have the ball, built on US Soccer Federation tracking data. I was in charge of the idea and the algorithm.',
    skills: ['Python', 'Pandas', 'Metric design', 'Tracking data'],
    visual: { kind: 'tile', big: 'Off-ball runs', small: 'scored from US Soccer Federation tracking data', tone: 'green' },
    actions: [{ label: 'See it on Devpost', href: 'https://devpost.com/software/xgenius' }],
    sections: [
      {
        heading: 'The problem',
        body: [
          'Most soccer stats count what a player does with the ball. A decoy run that drags a defender away, or a run that opens space for a teammate, shows up nowhere.',
        ],
      },
      {
        heading: 'What we built',
        body: [
          'xGenius gives every off-ball run a number, which we called the Off-Ball Run Impact Score. The data tracked the position of every player and the ball, and marked events as true or false, such as whether a line was broken.',
          'We built it as a team. My part was the idea and the algorithm, which meant most of the data processing behind it.',
          'A run earns points for ending with the runner receiving the pass, for breaking the defensive line, for pushing that line back and for each opponent it gets past. It loses a little for every second it takes. Receiving the pass counts the most, then breaking the line.',
          'The scores are added up for each player and for each spell of possession, so you can see who makes the most useful runs and when.',
        ],
      },
      {
        heading: 'The hard part',
        body: [
          'The first difficulty was the data itself. It was so large and so detailed that a single spreadsheet took minutes to open. We got moving by choosing by hand exactly which stats we needed and working only with those.',
          'The second was the idea. It is hard to say what makes a run good, and it took a lot of brainstorming before we had a definition we could put into code.',
          'The third was time. We stayed up all night to finish it.',
        ],
      },
      {
        heading: 'What came of it',
        body: [
          'The results held up. The players we expected to score well did, and the scores matched what we knew of how each of them plays.',
          'It also taught me to begin with a huge dataset by deciding what I actually need from it.',
          'Most of all, it is where Vision at UPDT came from. Position data for every player and the ball was not something I could get for myself, so I set out to build a tool that would give me data like it.',
        ],
      },
    ],
  },
  {
    slug: 'voice-tutor',
    name: 'Design patterns voice tutor',
    year: '2025',
    role: 'Solo class project',
    pitch:
      'A phone number you could call to be taught software design patterns by voice, with no screen. Drawing its conversation as a flow chart later shaped how I designed the Pong Baseball app.',
    lede: 'A tutor you reached by calling a phone number. It taught software design patterns by voice, with no screen at all. I built it alone for a class assignment.',
    skills: ['Conversation design', 'Dialogflow CX', 'User flows'],
    visual: { kind: 'tile', big: 'No screen, just a voice', small: 'a tutor you reached by phone call', tone: 'blue' },
    actions: [],
    sections: [
      {
        heading: 'What I built',
        body: [
          'The assignment was to build a tutor that teaches over a phone call. I built it in Dialogflow CX, where a conversation is drawn as a flow chart and what the caller says decides where it goes next.',
          'It taught three design patterns: Strategy, Composite and Observer. I chose them because they were the three I most wanted to learn, and the ones that applied best to my course.',
          'A caller could ask for an example, a use case or the benefits of a pattern, and switch to another pattern in the middle of the call.',
          'It was used by me and by a few friends who called it for fun. The number no longer works, because keeping it live needed a paid subscription.',
        ],
      },
      {
        heading: 'The hard part',
        body: [
          'The tutor only understood the phrases I had trained it on. Anything outside them did not work. So the hardest part was the phrases: I had to put in a great many of them to cover the ways a caller might ask.',
          'Speaking was the smaller difficulty. Sometimes it could not understand me unless I said things clearly.',
        ],
      },
      {
        heading: 'What I learned',
        body: [
          'I learned how a design flows from one part to the next, and how to make sure that it flows well.',
          'Working with the flow chart helped me later, when I built the design flow of the Pong Baseball app.',
        ],
      },
    ],
  },
  {
    slug: 'robot',
    name: 'Litter-picking robot',
    year: '2021',
    role: 'School personal project',
    pitch:
      'A solar-powered robot I built at 15 to clear litter from my school\'s soccer field. It is where I first wrote code and learned to debug.',
    lede: 'A solar-powered robot that cleared litter from my school\'s soccer field. I built it when I was 15 and 16, guided by Dr. Maidul Islam. It is the project I started with.',
    skills: ['C++', 'Arduino', 'Wiring', 'Debugging'],
    visual: { kind: 'image', src: robotFront, alt: 'A 3D model of the tracked robot with a solar panel on its roof' },
    actions: [],
    sections: [
      {
        heading: 'The problem',
        body: [
          'The soccer field at my school was covered in litter all the time. I wanted a machine to clear it.',
          'I was 15 when I started and 16 when I finished. It was my Personal Project for the IB Middle Years Programme.',
        ],
      },
      {
        heading: 'What I built',
        body: [
          'A robot on tracks with a brush at the front. The brush sweeps litter in and knocks it into a collector on board. It runs on a solar panel, because it was meant for fields outdoors, where the sun is the easiest source of power.',
          'Dr. Maidul Islam helped me brainstorm and guided the design. He also helped a lot with the soldering and with building the structure. The wiring and all of the code were mine, written in C++ on an Arduino.',
          'It ran on a real field, though I have no video of that. The picture of it working is from a demo at my house.',
        ],
        images: [
          { src: robotFront, alt: 'The robot model from the front', caption: 'The design from the front' },
          { src: robotSide, alt: 'The robot model from the side', caption: 'The design from the side' },
          { src: robotCircuit, alt: 'The circuit diagram for the robot', caption: 'The circuit' },
          { src: robotAction, alt: 'The robot running in a demo at home', caption: 'A demo at home' },
        ],
      },
      {
        heading: 'The hard part',
        body: ['The motors were weak. Every now and then that made it difficult for the robot to turn.'],
      },
      {
        heading: 'What I learned',
        body: [
          'It was the first time I wrote code that made something happen on a real project.',
          'Debugging small things and working out the logic of a program were the first lessons in coding I ever had. I built on them when I started college as a computer science major.',
        ],
      },
    ],
  },
  {
    slug: 'island',
    name: '3D island',
    year: '2026',
    role: 'Personal project',
    pitch:
      'An earlier version of this portfolio, built as a small island you can walk around. The picture at the top of this page comes from it.',
    lede: 'An earlier version of this portfolio, built as a small 3D island you can walk around. The island at the top of the home page is drawn from it.',
    skills: ['Three.js', 'React Three Fiber', 'Computer graphics'],
    visual: { kind: 'image', src: '/home/island.jpg', alt: 'The plaza at the centre of the 3D island, with lantern-lit brick paths leading away from it' },
    actions: [{ label: 'Walk around the island', href: '/explore' }],
    sections: [
      {
        heading: 'Where the idea came from',
        body: [
          'The idea came to me while I watched my friend play Tomodachi Life. I thought, why not make my website a 3D gaming world?',
        ],
        images: [{ src: '/home/island.jpg', alt: 'The plaza at the centre of the island, with brick paths and lanterns', caption: 'The plaza at the centre of the island' }],
      },
      {
        heading: 'The first attempts',
        body: [
          'At first I meant to use clip art with simple vectors, just to make it happen. It was not the nicest, and it was not fulfilling my vision.',
          'Either the world was too flat or the themes were not consistent. It did not look well put together.',
        ],
      },
      {
        heading: 'What changed it',
        body: [
          'So I ended up actually designing it. I took the help of Claude Design, which had just been released at the time, to draft it out.',
          'Through that design process I learned the small steps of animation. It started off with simple 3D shapes. That is when it clicked for me that it is the exact concept I used for Qard, at a larger scale and with more layers of detail as you go.',
        ],
      },
      {
        heading: 'The most interesting part',
        body: [
          'The most interesting thing was making the Petronas Towers, because I was taking inspiration from how they were actually designed and drawn in real architecture.',
        ],
      },
      {
        heading: 'What I learned',
        body: ['I think this experience enhanced my computer art and graphics skills for front-end web development.'],
      },
    ],
  },
];

export function findProject(slug: string | undefined): WorkProject | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}
