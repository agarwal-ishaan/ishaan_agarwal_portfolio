// Facts live here and in chapters.js. Keep them in step with the resume PDF in public/.
const BASE = import.meta.env.BASE_URL;

export const links = {
  email: 'ia299@cornell.edu',
  linkedin: 'https://linkedin.com/in/ishaan-agw',
  github: 'https://github.com/agarwal-ishaan',
  resume: `${BASE}IshaanAgarwal.pdf`,
};

export const projects = [
  {
    id: 'video-studio',
    name: 'Generative Video Studio',
    text: 'At PromptDriven, I co-developed this pipeline from script to finished video. It uses 32 AI models.',
    links: [],
  },
  {
    id: 'calipr',
    name: 'Calipr',
    text: 'Shows where your AI spending is being wasted, in dollars.',
    links: [['Code', 'https://github.com/agarwal-ishaan/calipr']],
  },
  {
    id: 'papers',
    name: 'Paper implementations',
    text: 'LoRA and Stochastic Depth, rebuilt from scratch.',
    links: [['Code', 'https://github.com/agarwal-ishaan/paper_implementation']],
  },
  {
    id: 'rag-console',
    name: 'RAG evaluation console',
    text: 'Tells you whether a wrong answer came from search or from the model.',
    links: [],
  },
  {
    id: 'cnn-vit',
    name: 'CNNs and Vision Transformers',
    text: 'Which one learns better when there is little data.',
    links: [
      ['Code', 'https://github.com/agarwal-ishaan/InductiveVision'],
      ['Report', `${BASE}CNN-vs-ViT-Report.pdf`],
    ],
  },
  {
    id: 'gene-network',
    name: 'Breast cancer gene networks',
    text: 'Finding how genes relate, with more genes than patients.',
    links: [
      ['Report', `${BASE}Gene-Network-Report.pdf`],
      ['Slides', `${BASE}Gene-Network-Presentation.pdf`],
    ],
  },
  {
    id: 'github-archive',
    name: 'GitHub Archive pipeline',
    text: 'Processes 267,000+ GitHub events an hour.',
    links: [],
  },
];

export const skills = [
  ['AI', 'LLM agents, RAG, MCP, evals, model routing, PyTorch'],
  ['Languages', 'Python, Java, TypeScript, Kotlin, Rust, SQL'],
  ['Data', 'Kafka, Azure AI Search, PostgreSQL, knowledge graphs'],
  ['Cloud', 'AWS, GCP, Azure, Kubernetes, Terraform'],
];
