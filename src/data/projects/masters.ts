import type { Project } from "../types";

const code = (path: string, label = path.split("/").slice(-1)[0]) => ({
  label,
  href: `https://github.com/shaw-piyush/Masters-Agentic-RAG/blob/main/${path}`,
});

export const masters: Project = {
  slug: "masters-assistant",
  index: "03",
  name: "Masters Assistant",
  tagline: "An agentic RAG assistant for comparing grad programs. An early version recommended UB, where I'm studying now.",
  meta: "Solo · Since Jun 2025",
  status: "progress",
  links: [{ label: "GitHub", href: "https://github.com/shaw-piyush/Masters-Agentic-RAG" }],
  lanes: [
    {
      items: [
        {
          id: "q",
          tag: "Input",
          name: "Question",
          detail: "About programs, visas or SOPs",
          owner: "ext",
          info: {
            text: ["A student asks a question. Their profile goes into the system prompt, so answers fit them."],
            links: [code("app/agent/agent.py")],
          },
        },
        {
          id: "agent",
          tag: "Agent",
          name: "LangChain agent",
          detail: "Gemini 2.5 Flash picks a tool",
          owner: "me",
          info: {
            text: ["A LangChain agent on Gemini 2.5 Flash with conversation memory. It decides which tool can answer the question."],
            links: [code("app/agent/agent.py")],
          },
        },
        {
          branch: [
            {
              id: "retrieve",
              tag: "Retrieve",
              name: "ChromaDB search",
              detail: "University guides, visa documents, SOP tips",
              owner: "me",
              info: {
                text: ["Program documents are embedded with gemini-embedding-001 and searched by meaning in ChromaDB."],
                links: [code("app/rag/ingestion.py"), code("app/tools/retriever_tool.py")],
              },
            },
            {
              id: "web",
              tag: "Search",
              name: "Tavily web search",
              detail: "For rules that change, like visas",
              owner: "ext",
              info: {
                text: ["Used for anything that changes often, like admission or visa rules. Returns the top 3 results."],
                links: [code("app/tools/web_search_tool.py")],
              },
            },
            {
              id: "sql",
              tag: "Look up",
              name: "SQLite",
              detail: "University data · built, not wired in yet",
              owner: "me",
              info: {
                text: ["A universities table in SQLite with a query tool. The tool is built but not connected to the agent yet."],
                links: [code("app/tools/sql_tool.py"), code("scripts/seed_db.py")],
              },
            },
          ],
        },
        {
          id: "answer",
          tag: "Output",
          name: "Answer",
          detail: "From what the tools returned",
          owner: "me",
          info: {
            text: ["The agent writes the answer from what its tools returned, with the student's profile in context."],
            links: [code("app/agent/agent.py")],
          },
        },
      ],
    },
  ],
  myPart: "all of it. It started as a tool for my own grad-school research.",
  stack: ["Python", "LangChain", "Gemini", "ChromaDB", "Tavily"],
  trace: {
    button: "Walk through a question",
    source: "How a question moves through the agent · no saved runs yet",
    lines: [
      { step: "q", text: "The question and the student's profile go to the agent." },
      { step: "agent", text: "Gemini 2.5 Flash decides which tool can answer it." },
      { step: "retrieve", text: "Program documents are searched by meaning in ChromaDB." },
      { step: "web", text: "If it needs current rules, Tavily searches the web." },
      { step: "answer", text: "The agent answers from what the tools returned." },
    ],
  },
};
