export const en = {
  meta: {
    title: 'Luis Ruiz — Software Development Manager & IT Enthusiast',
    description:
      '+25 years building technology for education. AI, autonomous agent teams, and systems that actually matter.',
  },
  nav: {
    label: 'Sections',
    skills: 'Skills',
    photography: 'Photography',
    about: 'About',
  },
  hero: {
    name: 'Luis Ruiz',
    title: 'Software Development Manager & IT Enthusiast',
    passion:
      '+25 years building technology for education. Now at the intersection of AI, autonomous agent teams, and systems that actually matter.',
    cta: 'View skills',
  },
  skills: {
    title: 'Skills',
    intro: 'Frontend, backend, cloud and data, and artificial intelligence.',
    narrative:
      "At the intersection of artificial intelligence, autonomous agent teams, and educational technology. I build systems that don't just work — they transform how we learn and teach.",
    categories: {
      frontend: 'Frontend',
      backend: 'Backend',
      cloud: 'Cloud & Data',
      ai: 'AI & ML',
    },
  },
  photography: {
    title: 'Photography',
    intro:
      'Capturing moments that tell stories. Black and white photography lets me focus on what matters: light, form, and emotion.',
    close: 'Close',
    // Alt text for the six photographs, in the grid order of SectionPhotography.
    // Only what is visible in the frame: no places, dates or camera details.
    photos: [
      'A dirt path winding through open moorland toward the horizon under a sky full of cloud',
      'A still lake reflecting jagged peaks through low mist, evergreens on the shores',
      'Surf breaking over dark layered rocks at the foot of a cliff under storm clouds',
      'Sunlight falling through a misty forest of tall trunks and ferns',
      'A lone dead tree on cracked dry earth under a heavy sky',
      'Sun low over craggy peaks above a valley filled with cloud, boulders in the foreground',
    ],
  },
  playground: {
    title: 'The model in your browser',
    intro:
      'An honest demonstration of the AI work: a 0.5-billion-parameter model runs inside your browser and answers only with what this site says about me. There is no server behind it; just your GPU.',
    unsupported:
      'Your browser does not support WebGPU, so the model cannot run here. Chrome, Edge, Firefox (on desktop) and Safari 26 do; this demonstration offers no alternative.',
    startButton:
      'Download the model (~276 MB) and run it here',
    downloadNote:
      'It downloads once and stays in your browser cache. Nothing is sent during the download: the answer is generated on your machine.',
    loading: 'Preparing the model…',
    inputLabel: 'Your question',
    inputPlaceholder: 'What technology do you use? What do you photograph?',
    askButton: 'Ask',
    stopButton: 'Stop',
    thinking: 'Generating…',
    errorDevice:
      'The GPU lost the device and generation stopped. Reload the page to try again.',
    errorMemory:
      'The GPU ran out of memory to run the model on this machine.',
    errorQuota:
      'Your browser does not have enough storage to keep the model. Free up space and try again.',
    errorGeneric: 'Something failed while running the model.',
    errorDetailLabel: 'Technical detail:',
    firstTokenLabel: 'First token',
    tokensPerSecLabel: 'tokens/s',
    contextNote:
      'Answers come only from the curated text of this site; if something is not there, the model says it does not know.',
    attribution:
      'Model: Qwen2.5-0.5B-Instruct (Apache-2.0), running in your browser with WebLLM.',
    privacy: 'Nothing leaves your browser: neither the question nor the answer touches a server.',
  },
  about: {
    title: 'About',
    body: "Over 25 years in technology, always close to education. I've led development teams, designed architectures, and built platforms that impact millions of students. Today I explore the intersection of artificial intelligence and autonomous agent teams — because I believe the future of software lies in systems that think, collaborate, and evolve.",
  },
  footer: {
    linkedin: 'LinkedIn',
    github: 'GitHub',
  },
  a11y: {
    skipToContent: 'Skip to content',
  },
};
