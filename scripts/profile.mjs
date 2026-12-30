/** Everything the pictures say. Edit this file, then run `node scripts/build.mjs`. */
export const user = 'hammadk-devv';

export const about = [
  ['Role', 'Backend & AI Engineer'],
  ['Founder', 'Straux Technologies'],
  ['Location', 'Islamabad, Pakistan'],
  ['Degree', 'BS Software Engineering'],
];

export const stack = [
  ['Languages', 'TypeScript, Python, SQL'],
  ['Backend', 'Node.js, Express, FastAPI'],
  ['Data', 'PostgreSQL, MongoDB, Redis'],
  ['AI', 'LLMs, RAG, YOLOv8, OpenCV'],
];

export const projects = [
  { id: 'texvision', name: 'TexVision-Pro', art: 'scan', lang: 'Python', text: ['Finds faults in fabric', 'from a live camera'], fact: '94% precision, 90% recall' },
  { id: 'billing', name: 'Billing Engine', art: 'meter', lang: 'JavaScript', text: ['Meters API calls and AI', 'tokens for many tenants'], fact: 'Retries never bill twice' },
  { id: 'gateway', name: 'LLM Gateway', art: 'route', lang: 'Python', text: ['One API for OpenAI,', 'Anthropic and Gemini'], fact: 'Circuit breaker per provider' },
  { id: 'browser', name: 'Small Web Browser', art: 'pages', lang: 'TypeScript', text: ['A browser in a browser', 'for personal websites'], fact: 'Pages render sandboxed' },
  { id: 'cadence', name: 'Cadence Mart', art: 'grid', lang: 'JavaScript', text: ['A full online shop with', 'an admin side'], fact: 'React, Express, MongoDB' },
  { id: 'portfolio', name: 'Portfolio', art: 'type', lang: 'JavaScript', text: ['My site, styled like a', 'halftone print'], fact: 'Every diagram drawn in SVG' },
];

export const languageColors = { Python: '#3572A5', JavaScript: '#f1e05a', TypeScript: '#3178c6' };
