/**
 * What each project's page says beyond the shared project data: a heading
 * written for each section, and "what I learned" kept close to Parthiv's own words.
 */
export interface V2Override {
  /** One heading per section of the project's page, in order. */
  headings: string[];
  /** Replaces the body of the last section. */
  closing?: string[];
  /** Drop the last section where he has not said what he learned. */
  dropClosing?: boolean;
  /** A real picture added to one section, by its position. */
  extraImage?: { section: number; src: string; alt: string; caption: string };
}

export const V2: Record<string, V2Override> = {
  'pong-baseball': {
    headings: ['Scored on paper for years', 'One button for every play', 'Why stealing was the hardest rule', 'What I took from it'],
    closing: [
      'The game is not conventional baseball, so there was no rulebook to follow and I had to work out every rule myself.',
      'To make it digital, I had to turn each real-life rule into an algorithm that works from the press of a button.',
    ],
  },
  qard: {
    headings: ['A waitlist page before there was an app', 'A 3D card across the headline', 'The card that slowed the page down'],
    dropClosing: true,
  },
  'quote-search': {
    headings: ['Finding a quote you cannot quite remember', '493,000 quotes, each turned into numbers', 'Why FAISS and not pgvector'],
    dropClosing: true,
  },
  'vini-run': {
    headings: ['A machine with almost nothing to lean on', 'A state machine, written by hand', 'Drawing between two screen refreshes', 'Where I learned C'],
    closing: [
      'This game reflects how I learned the fundamentals of C.',
      'I did not only learn them. I implemented them by hand, keeping the different states in mind and seeing how they interact.',
    ],
  },
  soothe: {
    headings: ['A journal that reads your mood', 'I tested it from the inside and from the outside', 'My first time on a software team'],
    closing: [
      'It was my first introduction to building a product as a software engineer.',
      'It is the class where I learned the nitty-gritty of working in a team to build an app, and what roles there are to play.',
    ],
  },
  'receipt-reader': {
    headings: ['Receipts typed in by hand', 'A model that reads the receipt', 'Wrong numbers, then broken invoices', 'Learning to debug without a guide'],
    closing: [
      'I became more of an independent learner. It was my first job, and the debugging was much less guided and at a bigger scale.',
      'Figuring things out all by myself was intimidating at first. I learned how to do it by using Stack Overflow and asking language models for help.',
    ],
  },
  xgenius: {
    headings: ['The runs nobody counts', 'A score for every run', 'A spreadsheet that took minutes to open', 'Where Vision came from'],
    closing: [
      'The players we expected to do well did, and the scores lined up with how each of them plays.',
      'Those detailed stats on where every player and the ball were are what inspired the Vision part of UPDT. I wanted to build something that would give me positional data like they had.',
    ],
    extraImage: {
      section: 1,
      src: '/v2/xgenius-shot-heatmap.png',
      alt: 'A heatmap of shot probability by number of off-ball runs and total run score in a possession',
      caption: 'Real output from the hackathon: how often a possession ended in a shot, by the number of off-ball runs in it and their total score.',
    },
  },
  'voice-tutor': {
    headings: ['A tutor with no screen', 'Only the phrases I had taught it', "From a call's flow to an app's flow"],
    closing: [
      'I learned a lot about the flow of a design from one part to the next, and how to make sure it flows well.',
      'The flow chart I had to work with helped me a lot later, when I built the design flow of the Pong Baseball app.',
    ],
  },
  robot: {
    headings: ['A school field covered in litter', 'A brush, a collector and a solar panel', 'Motors too weak to turn', 'The first code I wrote for a project'],
    closing: [
      'It was the first time I wrote code to make something happen on a project.',
      'Debugging little things and figuring out the logic in the code was the first lesson I got. I built on it when I joined college as a CS major.',
    ],
  },
};

/** The one sentence on a home page row that names the hard part. */
export const HOOKS: Record<string, string> = {
  updt: 'Vision grades its own work, frame by frame, and sends only the doubtful ones to a person.',
  'pong-baseball': 'The hardest rule to write was stealing, where one player can steal for another.',
  qard: 'The 3D card slowed the page down. The fix was a plain rectangle.',
  valuations: 'The detail that matters is what you divide by.',
  'quote-search': 'I chose FAISS over pgvector because the quotes never change.',
  'vini-run': 'It is where I learned C, one state at a time.',
  soothe: 'I did much of the testing, from inside the code and from outside it.',
  'receipt-reader': 'It was my first job, and where I learned to debug without a guide.',
  xgenius: 'It is where the idea for Vision at UPDT came from.',
  'voice-tutor': 'It only understood the phrases I had taught it, so I taught it a great many.',
  robot: 'It is the first code I ever wrote for a project.',
  island: 'The picture at the top of this page comes from it.',
};
