/**
 * last30days-trending-skill
 *
 * Hybrid trending engine for:
 *  - AI
 *  - Agents
 *  - Trading
 *  - Custom1
 *  - Custom2
 *
 * This is a single-file skill designed for Kozzy's GitHub installer.
 * All fetchers are safe placeholders that return structured data.
 */

function getLast30DaysRange() {
  const now = new Date();
  const past = new Date();
  past.setDate(now.getDate() - 30);

  return {
    from: past.toISOString(),
    to: now.toISOString(),
  };
}

// Topic definitions
const TOPICS = {
  AI: {
    name: "AI",
    sources: ["githubAI", "xAI", "newsAI"],
    defaultModes: ["summary", "insights"],
  },
  Agents: {
    name: "Agents",
    sources: ["agentLogs", "githubAgents"],
    defaultModes: ["summary", "insights", "tasks"],
  },
  Trading: {
    name: "Trading",
    sources: ["tradeLogs", "marketNews"],
    defaultModes: ["summary", "insights", "tasks"],
  },
  Custom1: {
    name: "Custom1",
    sources: ["customSource1"],
    defaultModes: ["summary"],
  },
  Custom2: {
    name: "Custom2",
    sources: ["customSource2"],
    defaultModes: ["summary"],
  },
};

// --- Placeholder fetchers (safe, no external calls) -----------------------

async function fetch_githubAI(range) {
  return { source: "githubAI", items: [], range, note: "AI GitHub placeholder" };
}

async function fetch_xAI(range) {
  return { source: "xAI", items: [], range, note: "AI X/Twitter placeholder" };
}

async function fetch_newsAI(range) {
  return { source: "newsAI", items: [], range, note: "AI news placeholder" };
}

async function fetch_agentLogs(range) {
  return { source: "agentLogs", items: [], range, note: "Agent logs placeholder" };
}

async function fetch_githubAgents(range) {
  return { source: "githubAgents", items: [], range, note: "Agent repos placeholder" };
}

async function fetch_tradeLogs(range) {
  return { source: "tradeLogs", items: [], range, note: "Trading logs placeholder" };
}

async function fetch_marketNews(range) {
  return { source: "marketNews", items: [], range, note: "Market news placeholder" };
}

async function fetch_customSource1(range) {
  return { source: "customSource1", items: [], range, note: "Custom1 placeholder" };
}

async function fetch_customSource2(range) {
  return { source: "customSource2", items: [], range, note: "Custom2 placeholder" };
}

const FETCHERS = {
  githubAI: fetch_githubAI,
  xAI: fetch_xAI,
  newsAI: fetch_newsAI,
  agentLogs: fetch_agentLogs,
  githubAgents: fetch_githubAgents,
  tradeLogs: fetch_tradeLogs,
  marketNews: fetch_marketNews,
  customSource1: fetch_customSource1,
  customSource2: fetch_customSource2,
};

// --- Analysis payload builders --------------------------------------------

function buildPayload(type, topic, range, rawData) {
  const instructions = {
    summary: "Produce a concise, high-signal summary of the last 30 days.",
    insights: "Extract patterns, trends, and non-obvious insights.",
    tasks: "Generate actionable next steps based on the data.",
    raw: "Raw data only. Caller decides how to use it.",
  };

  return {
    type,
    topic,
    dateRange: range,
    rawData,
    instructionsForLLM: instructions[type] || "Unknown mode.",
  };
}

// --- Core engine ----------------------------------------------------------

async function runTrending(options = {}) {
  const {
    topic = "AI",
    modes,
    extraSources = [],
  } = options;

  const topicKey = TOPICS[topic] ? topic : "AI";
  const config = TOPICS[topicKey];
  const range = getLast30DaysRange();

  const sources = [...config.sources, ...extraSources];
  const fetchResults = [];

  for (const src of sources) {
    const fn = FETCHERS[src];
    if (!fn) {
      fetchResults.push({ source: src, error: "No fetcher implemented" });
      continue;
    }
    try {
      fetchResults.push(await fn(range));
    } catch (err) {
      fetchResults.push({ source: src, error: err.message });
    }
  }

  const modesToUse = Array.isArray(modes) && modes.length > 0
    ? modes
    : config.defaultModes;

  const analysisPayloads = modesToUse.map((m) =>
    buildPayload(m, config.name, range, fetchResults)
  );

  return {
    success: true,
    topic: config.name,
    dateRange: range,
    sources,
    fetchResults,
    analysisPayloads,
  };
}

// --- Skill definition ------------------------------------------------------

export const skill = {
  name: "last30days-trending-skill",
  description: "Hybrid trending engine for AI, Agents, Trading, Custom1, Custom2.",
  version: "1.0.0",
  author: "Ron + Kozzy",

  async init() {
    console.log("📦 last30days-trending-skill initialized");
  },

  async cleanup() {
    console.log("📦 last30days-trending-skill cleanup");
  },

  async execute(input) {
    let opts = {};
    if (typeof input === "string") {
      try { opts = JSON.parse(input); }
      catch { opts = { topic: input }; }
    } else if (typeof input === "object") {
      opts = input;
    }
    return await runTrending(opts);
  },

  tools: [
    {
      name: "runLast30DaysTrending",
      description: "Run hybrid trending analysis for a topic.",
      async call(query) {
        return await runTrending(query || {});
      },
    },
  ],

  topics: TOPICS,
};

export default skill;