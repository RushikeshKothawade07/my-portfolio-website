import { Profile } from "../lib/types";

export const initialProfile: Profile = {
  name: "Rushikesh Kothawade",
  headline: "AI Engineer | Generative AI & LLM Engineering | Multi-Agent Systems & Backend Infrastructure",
  currentRole: "Analyst – Generative AI & LLM Engineering at Deloitte",
  location: "Hyderabad, India",
  statusIndicator: "Online",
  yearsOfExperience: "2.5+",
  focus: "GenAI / Systems",
  avatarUrl: "/avatar.jpg",
  summary: "AI Engineer with 2.5+ years of experience engineering production GenAI applications, multi-agent systems, and scalable backend infrastructure. Currently at Deloitte (Analyst – Generative AI & LLM Engineering | Technology & Transformation, AI & Data) architecting enterprise GenAI platforms like BidCraft and AgentOps on GCP using LangGraph, Vertex AI (Gemini 2.5 Pro), BigQuery hybrid retrieval, and Cloud Run microservices. Previously Machine Learning Engineer at DigitalMain building multimodal document pipelines (Docling) and LangGraph research agents. Pursuing M.Tech in AI & ML from BITS Pilani (CGPA 7.50) and B.Tech from VIIT Pune (CGPA 9.64).",
  careerDirection: "Actively strengthening engineering fundamentals, system design, and distributed architectures while preparing for high-impact opportunities at leading product-based technology companies and FAANG.",
  contacts: {
    email: "rushikeshkothawade1@gmail.com",
    phone: "+91 95116 06016",
    linkedin: "https://linkedin.com/in/rushikesh-kothawade",
    github: "https://github.com/rushikeshkothawade",
    resumeUrl: "/resume.pdf",
    coverLetterUrl: "/cover-letter.pdf"
  },
  athleticPursuits: [
    {
      id: "gym",
      title: "Gym & Strength Conditioning",
      category: "Physical Discipline",
      routine: "4–5 Days / Week • Hypertrophy & Compound Lifts",
      description: "Structured progressive overload training centered on foundational compound movements (deadlifts, squats, overhead presses, and weighted pull-ups). Rigorous physical training provides the metabolic foundation and cognitive stamina necessary for 10-hour deep architectural engineering sessions.",
      mindset: "Progressive overload mirrors system design: continuous incremental stress, measurable benchmarks, deliberate recovery, and no cutting corners.",
    },
    {
      id: "swimming",
      title: "Swimming & Aerobic Stamina",
      category: "Active Recovery & Endurance",
      routine: "Freestyle Laps • Cardiovascular Conditioning",
      description: "Swimming delivers non-impact cardiovascular endurance, breath regulation, and full-body aerobic conditioning. Gliding through water provides an unmatched environment for mental decompression and solving complex algorithmic challenges away from screens.",
      mindset: "Pacing, breath control, and eliminating drag to achieve maximum forward momentum with minimal wasted energy.",
    },
    {
      id: "literature",
      title: "Technical Reading & Paper Analysis",
      category: "Continuous Learning",
      routine: "Weekly ArXiv & Distributed Systems Papers",
      description: "Deconstructing foundational whitepapers across distributed state machines, attention optimizations, SLM quantization (GGUF/AWQ), and agentic coordination topologies to ground practical engineering in academic theory.",
      mindset: "Deep domain mastery requires studying first-principle research, not just using high-level wrappers.",
    },
  ],
  profileLinks: [
    {
      id: "github",
      name: "GitHub",
      handle: "@rushikeshkothawade",
      url: "https://github.com/rushikeshkothawade",
      category: "Code & Open Source",
      badgeText: "Repositories & Architecture",
    },
    {
      id: "linkedin",
      name: "LinkedIn",
      handle: "in/rushikesh-kothawade",
      url: "https://linkedin.com/in/rushikesh-kothawade",
      category: "Professional Network",
      badgeText: "Career & Experience",
    },
    {
      id: "leetcode",
      name: "LeetCode",
      handle: "rushikeshkothawade",
      url: "https://leetcode.com/u/rushikeshkothawade",
      category: "Problem Solving",
      badgeText: "Data Structures & Algorithms",
    },
    {
      id: "credly",
      name: "Credly",
      handle: "rushikesh-kothawade",
      url: "https://www.credly.com/users/rushikesh-kothawade",
      category: "Verified Certifications",
      badgeText: "GCP & AWS Digital Badges",
    },
    {
      id: "huggingface",
      name: "Hugging Face",
      handle: "rushikeshkothawade",
      url: "https://huggingface.co/rushikeshkothawade",
      category: "AI Models & Spaces",
      badgeText: "Open Source GenAI",
    },
    {
      id: "kaggle",
      name: "Kaggle",
      handle: "rushikeshkothawade",
      url: "https://www.kaggle.com/rushikeshkothawade",
      category: "Machine Learning",
      badgeText: "Competitions & Datasets",
    },
    {
      id: "youtube",
      name: "YouTube",
      handle: "@rushikeshkothawade",
      url: "https://youtube.com/@rushikeshkothawade",
      category: "Video & Walkthroughs",
      badgeText: "Technical Walkthroughs",
    },
    {
      id: "gfg",
      name: "GeeksforGeeks",
      handle: "rushikeshkothawade",
      url: "https://www.geeksforgeeks.org/user/rushikeshkothawade/",
      category: "Problem Solving",
      badgeText: "DSA & Core CS",
    },
    {
      id: "hackerrank",
      name: "HackerRank",
      handle: "rushikesh_k",
      url: "https://www.hackerrank.com/rushikesh_k",
      category: "Competitive Coding",
      badgeText: "Problem Solving & Python",
    },
    {
      id: "codeforces",
      name: "Codeforces",
      handle: "rushikeshkothawade",
      url: "https://codeforces.com/profile/rushikeshkothawade",
      category: "Competitive Programming",
      badgeText: "Algorithmic Contests",
    },
    {
      id: "x",
      name: "X (Twitter)",
      handle: "@rushikesh_k",
      url: "https://x.com/rushikesh_k",
      category: "Social & Ideas",
      badgeText: "Tech Insights & AI Systems",
    },
    {
      id: "instagram",
      name: "Instagram",
      handle: "@rushikesh_kothawade",
      url: "https://instagram.com/rushikesh_kothawade",
      category: "Personal & Visuals",
      badgeText: "Fitness & Life",
    },
  ],
  beliefs: [
    {
      number: "01",
      title: "Good AI starts with good engineering",
      description: "Models are components, not magic. Clean abstractions, deterministic schemas, error isolation, and resilient backend pipelines determine whether an AI system succeeds in production.",
    },
    {
      number: "02",
      title: "Production systems matter more than impressive demos",
      description: "A notebook prototype that works 80% of the time is easy. A reliable, low-latency service handling edge cases, token limits, rate throttling, and schema drift is where real engineering happens.",
    },
    {
      number: "03",
      title: "Reliability, latency, cost, and observability are first-class design concerns",
      description: "Every LLM call incurs monetary cost, latency, and failure probability. Designing with caching, fallbacks, structured routing, and end-to-end tracing is mandatory.",
    },
    {
      number: "04",
      title: "Build things people actually need",
      description: "Technology exists to solve tangible human and business problems. I favor practical utility, clear workflows, and maintainable simplicity over hype-driven complexity.",
    },
  ],
  experiences: [
    {
      id: "deloitte",
      company: "Deloitte",
      role: "Analyst – Generative AI & LLM Engineering | Technology & Transformation, AI & Data",
      period: "Oct 2025 – Present",
      location: "Hyderabad, India",
      type: "Full-time",
      description: "Architecting and rolling out enterprise-scale stateful GenAI platforms, multi-agent workflows, and event-driven microservices on Google Cloud Platform (GCP).",
      technologies: [
        "Python",
        "LangGraph",
        "Vertex AI",
        "Gemini 2.5 Pro",
        "GCP",
        "BigQuery",
        "Cloud Run",
        "Pub/Sub",
        "FastAPI",
        "Pydantic",
        "SQL",
        "Flask",
        "Docker"
      ],
      keyContributions: [
        "BidCraft: Owned end-to-end architecture and rollout of a stateful GenAI platform on GCP using Python, LangGraph, and Vertex AI (Gemini 2.5 Pro), reducing proposal turnaround time by 80% across 4+ business lines.",
        "BidCraft: Engineered a two-stage hybrid retrieval pipeline in BigQuery using dense embeddings and keyword search across 1,500+ historical proposals, reducing Stage-2 search space by 90%+ to improve context precision.",
        "BidCraft: Orchestrated dependency-aware multi-agent workflows with claim-level grounding to automate RFP analysis, Q&A synthesis, and generation of 25+ slide PowerPoint decks in under 6 minutes.",
        "BidCraft: Built an event-driven asynchronous pipeline using Cloud Run and Pub/Sub, optimizing concurrency and memory limits to prevent OOM failures during traffic spikes while maintaining zero idle cost.",
        "AgentOps: Optimized SQL query execution, database access patterns, and API processing workflows, reducing query execution time by 30% and p95 API response latency by 25% through query profiling and performance tuning.",
        "AgentOps: Migrated 10+ core microservice APIs from Flask to asynchronous FastAPI with Pydantic schemas, increasing concurrent request throughput by 3.5x and reducing p99 latency by 35%."
      ],
      spotlightProject: {
        name: "BidCraft – Enterprise RFP Automation Platform",
        summary: "Enterprise-grade RFP automation platform on GCP orchestrating dependency-aware multi-agent workflows to synthesize proposal drafts and generate 25+ slide PowerPoint decks in under 6 minutes.",
        highlights: [
          "LangGraph stateful multi-agent workflows with claim-level grounding",
          "Two-stage hybrid retrieval in BigQuery cutting search space by 90%+",
          "Vertex AI (Gemini 2.5 Pro) with 80% faster proposal turnaround across 4+ business lines",
          "Event-driven Cloud Run & Pub/Sub architecture with zero idle cost"
        ],
      },
    },
    {
      id: "digitalmain",
      company: "DigitalMain Pvt. Ltd.",
      role: "Machine Learning Engineer",
      period: "Jun 2024 – Oct 2025",
      location: "Pune, India",
      type: "Full-time",
      description: "Engineered multimodal document ingestion pipelines, stateful research agent workflows, and scalable speech inference microservices.",
      technologies: [
        "Python",
        "Docling",
        "LangGraph",
        "Whisper Large",
        "Docker",
        "AWS ECR",
        "CI/CD",
        "Scikit-learn",
        "FastAPI",
        "Pandas",
        "NumPy"
      ],
      keyContributions: [
        "Engineered multimodal document ingestion pipelines using Docling to semantically chunk complex PDFs and spreadsheets with table preservation, boosting downstream retrieval Recall@5 by 38% across 5,000+ technical documents.",
        "Architected stateful multi-step workflows for a LangGraph Deep Research Agent with hierarchical query decomposition and source verification, slashing executive research preparation time from 4 hours to under 10 minutes.",
        "Containerized and deployed Whisper Large using Docker and AWS ECR with automated CI/CD, replacing AWS Transcribe and reducing transcription costs by 50%."
      ],
    },
  ],
  internships: [],
  projects: [
    {
      id: "autonomous-sre",
      slug: "autonomous-sre",
      title: "Autonomous SRE – Self-Healing and RCA Agent",
      tagline: "Autonomous SRE agent for FastAPI microservices that monitors API health, identifies root-cause commits via Git blame, and deploys targeted LLM-generated code fixes.",
      category: "Autonomous Agents & SRE",
      featured: true,
      problem: "Production FastAPI microservice incidents often cause extended downtime while on-call engineers manually inspect stack traces, query logs, hunt through git histories, and test patches. Sending whole codebases to LLMs incurs huge token costs and risks hallucinated regressions.",
      architecture: "Event-driven diagnosis pipeline: (1) Health check watcher detects API anomalies; (2) Git blame tracer isolates offending commits; (3) AST parser extracts only the failing 20-line function block instead of sending entire source files; (4) LLM-powered diagnostic agent generates a minimal patch; (5) Isolated Pytest sandbox runs verification tests; (6) Automated 95/5 canary rollout with instant rollback on regression.",
      technologies: [
        "Python",
        "AST",
        "ReAct",
        "Docker",
        "Git",
        "Pytest",
        "FastAPI"
      ],
      challenges: [
        "Extracting precisely scoped code contexts via AST parsing without losing critical module dependencies.",
        "Preventing execution of risky or non-deterministic generated patches inside production pipelines.",
        "Achieving zero-downtime microservice recovery with automated rollback if canary tests show latency degradation."
      ],
      decisions: [
        "Parsed Python AST to isolate the exact failing function AST node, dramatically reducing token context and cost to $0.0034 per fix.",
        "Required sandbox Pytest execution with strict timeout limits before authorizing patch promotion.",
        "Implemented 95/5 canary deployment strategy with automatic rollback thresholds."
      ],
      githubUrl: "https://github.com/rushikeshkothawade/autonomous-sre",
      liveUrl: "https://autonomous-sre.demo.rushikesh.dev",
      highlights: [
        "Monitors FastAPI health and pinpoints root-cause commits using Git blame",
        "Cuts token usage by >90% ($0.0034 per fix) via AST parsing of failing functions",
        "Validates candidate patches inside isolated Pytest container sandboxes",
        "Automates 95/5 canary rollouts with instant rollback on regression"
      ]
    },
    {
      id: "sqlmind-text-to-sql",
      slug: "sqlmind-text-to-sql",
      title: "SQLMind – AI Text-to-SQL Engine",
      tagline: "Enterprise LLM Text-to-SQL engine with graph-based schema discovery, parallel candidate generation, and sandboxed database guardrails.",
      category: "Data Systems & GenAI",
      featured: true,
      problem: "Translating complex business natural language into multi-table SQL queries frequently fails on large enterprise database schemas due to schema token bloating, ambiguous join paths across 20+ tables, and security risks from unbounded execution.",
      architecture: "Multi-stage Text-to-SQL orchestration: (1) Graph-based schema discovery using NetworkX to map relational tables, foreign keys, and minimal Steiner trees; (2) Parallel candidate generation cutting prompt tokens by 80%+; (3) Consensus ranking resolving multi-table joins; (4) Backend supporting custom SQLite and DuckDB uploads; (5) Query AST validation with bounded error self-repair loops and read-only execution guardrails.",
      technologies: [
        "Python",
        "LLMs",
        "LangChain",
        "Vector Search",
        "SQLite",
        "DuckDB",
        "NetworkX"
      ],
      challenges: [
        "Preventing prompt token bloat when presenting relational database schemas with dozens of tables and hundreds of columns.",
        "Accurately selecting correct join paths across indirect foreign key relationships without Cartesian explosions.",
        "Securing execution environments against harmful DDL or mutating queries."
      ],
      decisions: [
        "Represented schema foreign-key topologies as a NetworkX graph to extract only relevant subgraphs, reducing prompt overhead by 80%+.",
        "Employed parallel generation with consensus ranking to resolve ambiguous multi-table join paths.",
        "Enforced AST-level read-only checks to guarantee zero mutation of production databases."
      ],
      githubUrl: "https://github.com/rushikeshkothawade/sqlmind",
      liveUrl: "https://sqlmind.demo.rushikesh.dev",
      highlights: [
        "Graph-based schema discovery using NetworkX cutting prompt tokens by >80%",
        "Parallel candidate SQL generation with consensus ranking for complex joins",
        "Pluggable upload support for custom SQLite and high-speed DuckDB analytics",
        "Query AST validation with bounded self-repair and strict read-only guardrails"
      ]
    },
    {
      id: "bidcraft-rfp-generator",
      slug: "bidcraft-rfp-generator",
      title: "BidCraft — Enterprise RFP Automation Platform",
      tagline: "Multi-agent orchestration platform that synthesizes enterprise knowledge into structured RFP proposal responses and client presentations.",
      category: "Multi-Agent Systems",
      featured: true,
      problem: "Responding to complex enterprise RFPs requires sales and technical teams to manually search through hundreds of internal documents, past bids, and compliance sheets, resulting in weeks of repetitive drafting and inconsistent proposal quality.",
      architecture: "Built with LangGraph state machine orchestration: (1) Ingestion agent parses complex RFP PDFs and tables; (2) Hybrid search agent executes parallel vector queries and keyword BM25 queries over BigQuery knowledge repositories; (3) Drafting agent synthesizes section-specific answers adhering to brand voice; (4) Compliance verification agent checks claims against verified facts; (5) Presentation compiler generates styled PowerPoint (.pptx) decks.",
      technologies: [
        "Python",
        "LangGraph",
        "LangChain",
        "Google Cloud Platform",
        "Vertex AI",
        "Gemini 2.5 Pro",
        "BigQuery",
        "FastAPI",
        "python-pptx"
      ],
      challenges: [
        "Synthesizing lengthy documents while preserving citation grounding and zero hallucination of factual enterprise capabilities.",
        "Balancing deterministic presentation layout generation with flexible LLM content outputs in PowerPoint decks.",
        "Managing multi-agent state persistence, error rollbacks, and asynchronous background job queues."
      ],
      decisions: [
        "Adopted LangGraph state graphs over linear chains to enable cyclical critique, re-planning, and parallel agent execution.",
        "Used BigQuery with hybrid search to leverage both semantic vector embeddings and exact keyword matching for regulatory compliance clauses.",
        "Sanitized and decoupled all proprietary enterprise logic to maintain strict organizational confidentiality."
      ],
      githubUrl: "https://github.com/rushikeshkothawade/bidcraft-poc",
      liveUrl: "https://bidcraft.demo.rushikesh.dev",
      highlights: [
        "Multi-agent LangGraph workflow with independent drafting and critique nodes",
        "Hybrid dense vector + keyword BM25 retrieval over BigQuery enterprise store",
        "Automated corporate-branded PowerPoint (.pptx) deck generation",
        "Strict citation grounding with verifiable source document references"
      ]
    },
    {
      id: "ai-meeting-assistant",
      slug: "ai-meeting-assistant",
      title: "AI Meeting Assistant",
      tagline: "Automated meeting intelligence platform with audio transcription, structured action extraction, and bi-directional Google Sheets sync.",
      category: "GenAI & Automation",
      featured: true,
      problem: "Unstructured audio recordings and messy meeting notes frequently lead to lost action items, vague ownership, and missing deadlines. Manual note-taking is slow and fails to create auditable, trackable tasks in operational systems.",
      architecture: "A multi-stage pipeline: (1) Audio ingestion with chunking and Whisper speech-to-text; (2) Speaker-aware transcription alignment; (3) Map-reduce summarization with LangChain; (4) Strict Pydantic JSON schema extraction for action items (owner, deadline, deliverables); (5) Human-in-the-loop validation review interface; (6) Bi-directional Google Sheets sync via Google Cloud Service Accounts.",
      technologies: [
        "Python",
        "FastAPI",
        "LangChain",
        "OpenAI Whisper / Gemini",
        "Google Sheets API",
        "Pydantic",
        "Docker",
        "Next.js"
      ],
      challenges: [
        "Maintaining speaker continuity and temporal context across chunked audio streams without running into token context limits.",
        "Preventing hallucination in action item extraction while ensuring exact entity and deadline attribution.",
        "Ensuring idempotent row insertion and conflict resolution during bi-directional Google Sheets updates."
      ],
      decisions: [
        "Implemented strict Pydantic JSON schema output enforcement to eliminate parsing deviations in downstream systems.",
        "Added a mandatory human-in-the-loop review interface before triggering external API writes to production trackers.",
        "Implemented exponential backoff and request batching to respect Google Sheets API rate limits."
      ],
      githubUrl: "https://github.com/rushikeshkothawade/ai-meeting-assistant",
      liveUrl: "https://meeting-assistant.demo.rushikesh.dev",
      highlights: [
        "Speech-to-text ingestion supporting both audio uploads and raw text notes",
        "Deterministic action item extraction: Task, Assignee, Priority, Due Date",
        "Human review staging gate prior to external spreadsheet commitment",
        "Searchable historical meeting repository with semantic filtering"
      ]
    }
  ],
  skills: {
    "Programming": [
      "Python",
      "SQL"
    ],
    "Generative AI": [
      "LLMs",
      "RAG",
      "Embeddings",
      "Vector Search",
      "Hybrid Retrieval",
      "Reranking",
      "LLM Evaluation",
      "Multi-Agent Systems",
      "LangGraph",
      "LangChain"
    ],
    "AI / ML": [
      "Scikit-learn",
      "Transformers",
      "NLP",
      "Computer Vision",
      "Recommendation Systems",
      "Transfer Learning",
      "Fine-tuning"
    ],
    "Backend & Databases": [
      "FastAPI",
      "Flask",
      "REST APIs",
      "Redis",
      "PostgreSQL",
      "SQLite",
      "DuckDB"
    ],
    "Cloud & DevOps": [
      "GCP",
      "AWS",
      "BigQuery",
      "Docker",
      "CI/CD",
      "Git",
      "Cloud Run",
      "Pub/Sub"
    ]
  },
  education: [
    {
      id: "edu-0",
      institution: "Birla Institute of Technology and Science, Pilani",
      program: "Hyderabad, India • Work Integrated Learning",
      degree: "M.Tech in Artificial Intelligence and Machine Learning",
      period: "Jan 2026 – Dec 2027 (Expected)",
      status: "Pursuing",
      cgpa: "CGPA: 7.50/10.00",
      details: "Rigorous academic curriculum covering advanced deep learning, mathematical foundations of machine learning, reinforcement learning, and distributed AI computing.",
      logoUrl: undefined
    },
    {
      id: "edu-1",
      institution: "Vishwakarma Institute of Information Technology",
      program: "Pune, India • Savitribai Phule Pune University",
      degree: "B.Tech in Mechanical Engineering",
      period: "Dec 2021 – May 2024",
      status: "Completed",
      cgpa: "CGPA: 9.64/10.00",
      details: "Strong grounding in computational methods, numerical modeling, mathematical optimization, and engineering problem-solving fundamentals.",
      logoUrl: undefined
    }
  ],
  recommendations: [
    {
      id: "rec-eric-hayes",
      authorName: "Eric Hayes",
      authorTitle: "Empowering Small Businesses",
      authorLinkedin: "https://www.linkedin.com/in/eric-hayes-analytics/",
      connectionDegree: "1st",
      relationship: "November 13, 2025, Eric worked with Rushikesh on the same team",
      text: "Rushikesh was very knowledgeable, capable, and flexible. Worked quite well with timezone differences and carried out his work efficiently and effectively, keeping open communications throughout.",
      type: "received",
      orderIndex: 0
    }
  ],
  achievements: [
    {
      title: "GATE 2024 – Data Science & Artificial Intelligence",
      rank: "AIR: 3506 | Score: 441",
      description: "National competitive examination testing mathematical foundations, probability & statistics, linear algebra, data structures, algorithms, machine learning, and AI fundamentals.",
      imageUrl: "/certificates/gate-scorecard.png"
    },
    {
      title: "Coding Ninjas Innovate India Coding Championship (IICC) 2022",
      rank: "AIR 2,689 / 25,000+ participants",
      description: "National algorithmic programming championship testing data structures, algorithms, mathematical problem solving, and competitive programming."
    }
  ],
  certifications: [
    {
      id: "gcp-pml",
      name: "Google Cloud Professional Machine Learning Engineer",
      issuer: "Google Cloud",
      issued: "Issued",
      credentialId: "Verified Professional",
      verificationUrl: "https://www.credly.com/users/rushikesh-kothawade",
      status: "Active",
      badge: "GCP-ML"
    },
    {
      id: "aws-aip",
      name: "AWS Certified AI Practitioner",
      issuer: "Amazon Web Services",
      issued: "Issued",
      credentialId: "Verified Professional",
      verificationUrl: "https://www.credly.com/users/rushikesh-kothawade",
      status: "Active",
      badge: "AWS-AIP"
    },
    {
      id: "aws-saa",
      name: "AWS Certified Solutions Architect – Associate",
      issuer: "Amazon Web Services",
      issued: "Active / Verified",
      credentialId: "Verified Credential",
      verificationUrl: "https://aws.amazon.com/certification/certified-solutions-architect-associate",
      status: "Active",
      badge: "AWS-SAA"
    }
  ],
  currentlyExploring: [
    {
      topic: "Autonomous SRE & Self-Healing Systems",
      focus: "Automating root-cause analysis (RCA), AST-based targeted code diagnosis, Pytest sandboxing, and canary rollback loops."
    },
    {
      topic: "Graph-based Text-to-SQL Discovery",
      focus: "NetworkX foreign key graph schema extraction, parallel candidate generation, and consensus multi-table join synthesis."
    },
    {
      topic: "Enterprise RFP Multi-Agent Architectures",
      focus: "LangGraph stateful workflows, claim-level factual grounding, and automated 25+ slide PowerPoint generation in under 6 minutes."
    },
    {
      topic: "Hybrid Dense-Sparse RAG at Scale",
      focus: "BigQuery embeddings and BM25 two-stage retrieval reducing stage-2 search space by 90%+."
    },
    {
      topic: "Event-driven Serverless Microservices",
      focus: "Cloud Run and Pub/Sub concurrency tuning for high-throughput zero-idle-cost agent pipelines."
    },
    {
      topic: "Multimodal Document Intelligence",
      focus: "Docling semantic table preservation and chunking strategies boosting downstream retrieval Recall@5 across technical documentation."
    }
  ],
  faq: [
    {
      question: "Tell me about Rushikesh.",
      answer: "Rushikesh Kothawade is an AI Engineer based in Hyderabad, India with 2.5+ years of experience engineering production GenAI applications, multi-agent systems, and scalable backend infrastructure. He currently serves as an Analyst – Generative AI & LLM Engineering at Deloitte (Technology & Transformation, AI & Data), architecting enterprise GenAI platforms like BidCraft and AgentOps on GCP. He previously worked as a Machine Learning Engineer at DigitalMain and is pursuing an M.Tech in AI & ML from BITS Pilani (CGPA 7.50)."
    },
    {
      question: "What are his key enterprise projects at Deloitte?",
      answer: "At Deloitte, Rushikesh owned the end-to-end architecture and rollout of BidCraft, an enterprise RFP automation platform on GCP using Python, LangGraph, and Vertex AI (Gemini 2.5 Pro) that reduced proposal turnaround time by 80% across 4+ business lines and generated 25+ slide decks in under 6 minutes. He also developed AgentOps, optimizing SQL queries by 30% and migrating core microservices from Flask to asynchronous FastAPI schemas for a 3.5x throughput increase."
    },
    {
      question: "What open source projects has he built?",
      answer: "Rushikesh built Autonomous SRE (a self-healing RCA agent for FastAPI microservices that isolates root causes via Git blame and AST parsing, cutting token usage by >90% to $0.0034/fix with canary rollouts) and SQLMind (an enterprise Text-to-SQL engine using NetworkX graph-based schema discovery to cut prompt tokens by >80% with SQLite/DuckDB support and consensus join ranking)."
    },
    {
      question: "What are his educational background and achievements?",
      answer: "Rushikesh is pursuing his M.Tech in AI & ML from BITS Pilani (WILP, expected Dec 2027, CGPA 7.50/10.00) and holds a B.Tech in Mechanical Engineering from VIIT Pune (CGPA 9.64/10.00). He achieved All India Rank (AIR) 3506 with a score of 441 in GATE 2024 (Data Science & AI), and AIR 2,689 out of 25,000+ participants in Coding Ninjas IICC 2022."
    },
    {
      question: "How can I contact him?",
      answer: "You can contact Rushikesh by email at rushikeshkothawade1@gmail.com, by phone at +91 95116 06016, or on LinkedIn (/in/rushikesh-kothawade) and GitHub (@rushikeshkothawade)."
    }
  ]
};
