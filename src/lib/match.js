// Plain word matching, all in the browser. Each rule: what we call it, what to look for, which scenes it lifts.
const rules = [
  ['AI agents', /\bagent(s|ic)?\b|tool[- ](calling|use)|\bmcp\b|orchestrat/, { agent: 6, runtime: 4 }],
  ['RAG', /\brag\b|retrieval/, { ubs: 4, agent: 2 }],
  ['evals', /\bevals?\b|\bevaluation|llm[- ]as[- ]judge/, { runtime: 3, agent: 3 }],
  ['LLMs', /\bllms?\b|language model|\bgenai\b|generative ai/, { runtime: 3, agent: 2 }],
  ['fast inference', /latency|inference|performance|throughput|\bfast(er)?\b|\bspeed/, { runtime: 6 }],
  ['Rust', /\brust\b/, { runtime: 5 }],
  ['backend systems', /back[- ]?end|infrastructure|distributed|\bplatform/, { runtime: 3, ubs: 3 }],
  ['data pipelines', /pipelines?|\betl\b|data (engineer|platform|infra)|streaming/, { ubs: 6 }],
  ['Kafka', /kafka/, { ubs: 4 }],
  ['search', /\bsearch\b|elasticsearch|\bindexing/, { ubs: 4 }],
  ['knowledge graphs', /knowledge graph|ontolog|\bnlp\b|entity/, { ubs: 4 }],
  ['Java', /\bjava\b|spring boot/, { ubs: 4 }],
  ['Kubernetes', /kubernetes|\bk8s\b|\baks\b/, { ubs: 3 }],
  ['finance', /financ|\bbank|trading|fintech/, { ubs: 4 }],
  ['video', /\bvideo|multimodal|generative media/, { studio: 6 }],
  ['Android XR', /android|\bxr\b|\bar\b|\bvr\b|kotlin|\b3d\b|spatial/, { studio: 7 }],
  ['shipping products', /forward[- ]deployed|founding|start-?up|0 to 1|zero to one|\bship/, { studio: 4, runtime: 4 }],
  ['research', /\bresearch|causal|statistic|scientist|experiment/, { research: 6 }],
  ['embeddings', /embedding/, { research: 4 }],
  ['machine learning', /machine learning|pytorch|deep learning|\bml\b/, { research: 4 }],
  ['AI cost', /\bcosts?\b|\bspend|finops|observability/, { runtime: 3 }],
  ['patents', /patent|\binvent/, { patents: 7 }],
  ['Python', /\bpython\b/, { agent: 1, runtime: 1 }],
  ['TypeScript', /typescript|\breact\b|next\.?js|front[- ]?end|full[- ]?stack/, { studio: 2, runtime: 1 }],
  ['SQL', /\bsql\b|postgres/, { ubs: 2 }],
  ['cloud', /\baws\b|\bgcp\b|\bazure\b|google cloud|terraform/, { ubs: 1, runtime: 1 }],
];

export function match(text, ids) {
  const words = text.toLowerCase();
  const found = rules.filter(([, look]) => look.test(words));
  const score = Object.fromEntries(ids.map((id) => [id, 0]));
  for (const [, , lift] of found) for (const id in lift) score[id] += lift[id];
  return {
    found: found.map(([label]) => label),
    order: [...ids].sort((a, b) => score[b] - score[a] || ids.indexOf(a) - ids.indexOf(b)),
  };
}
