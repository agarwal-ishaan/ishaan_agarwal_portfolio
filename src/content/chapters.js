// The big scenes. Keep each to one line and at most three numbers.
const BASE = import.meta.env.BASE_URL;
const ink = '#14222b', deep = '#123c4a';

export const opening = [deep, '#ffffff', '#ffd84d', '#ff9472'];

export const chapters = [
  {
    id: 'runtime', name: 'Prompt Runtime', from: 'PromptDriven, 2026',
    line: 'Describe an app in plain English and use it before any code is written.',
    stats: [['40K+', 'LLM calls a week'], ['43%', 'less time per LLM call (median)'], ['7 ms', 'startup in Rust, from 767 in Python']],
    links: [['Website', 'https://promptdriven.ai']],
    colors: ['#ffd84d', ink, ink, '#c2410c'],
  },
  {
    id: 'ubs', name: 'UBS', from: 'Software engineer, 2023 to 2025',
    line: 'Data pipelines, search and a knowledge graph for a platform with 1.8M+ users.',
    stats: [['<1 s', 'to search across the data'], ['200K', 'API calls a day'], ['2.4M+', 'records reindexed, no downtime']],
    links: [],
    colors: ['#f4f7f8', deep, '#e4572e', '#1f8a9e'],
  },
  {
    id: 'agent', name: 'Agentic Consultant', from: 'Personal project',
    line: "A research agent that checks every source it cites, and blocks advice it can't back up.",
    stats: [['208', 'automated tests']],
    links: [['Read the code', 'https://github.com/agarwal-ishaan/AgenticConsultant']],
    colors: ['#a9d4ee', ink, ink, '#ffffff'],
  },
  {
    id: 'research', name: 'Cornell research', from: 'Team of five, 2026',
    line: 'Can text embeddings stand in for what nobody measured?',
    stats: [['2.3 to 3.4x', 'lower estimation error than standard covariates alone']],
    links: [['Report', `${BASE}PSID-Causal-Inference-Report.pdf`], ['Poster', `${BASE}PSID-Causal-Inference-Poster.pdf`], ['Code', 'https://github.com/Embedding-Based-Causal-Inference/psid_causal_inference/tree/ishaan']],
    colors: ['#b9e3d0', deep, '#7a3fd1', '#e4572e'],
  },
  {
    id: 'studio', name: 'Prompt Driven Studio', from: 'PromptDriven, 2026',
    line: 'An Android XR app that turns what you say into video. I shipped it alone in 4 weeks.',
    stats: [['100+', 'users']],
    links: [['Watch the demo', 'https://youtu.be/mRUUsewzJ0I'], ['Google Play', 'https://play.google.com/store/apps/details?id=com.gvs.wirecast']],
    colors: ['#ff9472', ink, ink, '#ffffff'],
  },
  {
    id: 'patents', name: 'Patents', from: 'Named inventor, 2026',
    line: 'Two U.S. provisional applications. Patent pending on Prompt Runtime and Prompt Driven Studio.',
    stats: [], links: [],
    colors: ['#cfc0f5', ink, '#5b2bb5', '#ffffff'],
  },
];
