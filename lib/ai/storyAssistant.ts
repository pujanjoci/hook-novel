import { StoryBibleData } from '@/types/novel';

export interface AssistantQueryContext {
  projectId: string;
  query: string;
  timestamp: string;
}

export interface AssistantResponse {
  answer: string;
  sourceEntities?: Array<{ type: string; id: string; name: string }>;
  suggestedFollowUps?: string[];
}

/**
 * Packages the Story Bible database into a structured context payload
 * ready for future LLM / AI integrations.
 */
export function packageStoryContextForAI(data: StoryBibleData): string {
  const { project, characters, arcs, mysteries, foreshadowing, plotThreads } = data;

  const charactersList = characters
    .map(
      (c) =>
        `- ${c.name} (${c.role}, ${c.importance}): Goals: [Short: ${c.shortTermGoal || 'none'}, Long: ${
          c.longTermGoal || 'none'
        }]. Secrets: ${c.secrets.join('; ') || 'none'}.`
    )
    .join('\n');

  const arcsList = arcs
    .map(
      (a) =>
        `- Arc ${a.arcNumber}: "${a.title}" (Status: ${a.status}). Main Conflict: ${a.mainConflict}. Goal: ${a.goal}`
    )
    .join('\n');

  const mysteriesList = mysteries
    .map(
      (m) =>
        `- Mystery: "${m.name}" (Status: ${m.status}). Question: ${m.question}. Clues: ${m.knownClues.join(
          ', '
        )}`
    )
    .join('\n');

  const foreshadowingList = foreshadowing
    .map((f) => `- Foreshadowing: "${f.detail}" -> Hints at: "${f.hintsAt}" (Status: ${f.status})`)
    .join('\n');

  return `### NOVEL CONTEXT
Title: ${project.title}
Logline: ${project.logline}
Premise: ${project.premise}
Core Conflict: ${project.coreConflict}

### CHARACTERS
${charactersList}

### ARCS
${arcsList}

### MYSTERIES
${mysteriesList}

### FORESHADOWING
${foreshadowingList}
`;
}

/**
 * Local Story Assistant Engine:
 * An offline query engine that analyzes the story database directly without external APIs.
 * Supports natural language lookups such as:
 * - "What unresolved mysteries involve [Name]?"
 * - "Which characters have no defined goals?"
 * - "What foreshadowing is still unpaid?"
 * - "Summarize current arc"
 */
export function queryStoryDatabaseLocally(query: string, data: StoryBibleData): AssistantResponse {
  const normalized = query.toLowerCase().trim();

  // 1. Unresolved mysteries
  if (normalized.includes('mysteries') || normalized.includes('mystery')) {
    // Check if a character is mentioned
    const matchedChar = data.characters.find((c) => normalized.includes(c.name.toLowerCase()));
    let list = data.mysteries.filter((m) => m.status !== 'solved');
    if (matchedChar) {
      list = list.filter((m) => m.relatedCharacterIds?.includes(matchedChar.id));
      return {
        answer:
          list.length > 0
            ? `Found ${list.length} unresolved mystery/mysteries involving ${matchedChar.name}:\n\n` +
              list
                .map(
                  (m) =>
                    `• **${m.name}** (${m.status}): ${m.question}\n  *Known Clues:* ${
                      m.knownClues.join(', ') || 'None noted yet'
                    }`
                )
                .join('\n\n')
            : `No unresolved mysteries are currently linked specifically to ${matchedChar.name}.`,
        sourceEntities: list.map((m) => ({ type: 'mystery', id: m.id, name: m.name })),
        suggestedFollowUps: [
          `What foreshadowing is linked to ${matchedChar.name}?`,
          'Show all unsolved mysteries',
        ],
      };
    }

    return {
      answer:
        `There are currently ${list.length} unresolved mysteries in "${data.project.title}":\n\n` +
        list
          .map(
            (m) =>
              `• **${m.name}** [${m.status.toUpperCase()}]: ${m.question} (Importance: ${m.importance})`
          )
          .join('\n'),
      sourceEntities: list.map((m) => ({ type: 'mystery', id: m.id, name: m.name })),
      suggestedFollowUps: ['Which characters have no goals?', 'Show unpaid foreshadowing'],
    };
  }

  // 2. Characters without goals
  if (normalized.includes('goals') || normalized.includes('goal')) {
    const missingGoals = data.characters.filter((c) => !c.shortTermGoal && !c.longTermGoal);
    if (missingGoals.length > 0) {
      return {
        answer:
          `Found ${missingGoals.length} character(s) without short-term or long-term goals:\n\n` +
          missingGoals.map((c) => `• **${c.name}** (${c.role}, ${c.importance})`).join('\n') +
          `\n\nGiving each character concrete motivations will strengthen your story conflicts.`,
        sourceEntities: missingGoals.map((c) => ({ type: 'character', id: c.id, name: c.name })),
        suggestedFollowUps: ['Show lead characters', 'Run continuity check'],
      };
    } else {
      return {
        answer: `All ${data.characters.length} characters in your project have at least one defined goal!`,
        suggestedFollowUps: ['Show unresolved mysteries', 'Show unpaid foreshadowing'],
      };
    }
  }

  // 3. Foreshadowing query
  if (normalized.includes('foreshadow') || normalized.includes('payoff')) {
    const unpaid = data.foreshadowing.filter(
      (f) => f.status === 'planted' || f.status === 'reinforced'
    );
    return {
      answer:
        `Found ${unpaid.length} planted foreshadowing item(s) awaiting payoff:\n\n` +
        unpaid
          .map(
            (f) =>
              `• **"${f.detail}"**\n  *Hints at:* ${f.hintsAt} (Status: ${f.status})`
          )
          .join('\n\n'),
      sourceEntities: unpaid.map((f) => ({ type: 'foreshadowing', id: f.id, name: f.detail.slice(0, 30) })),
      suggestedFollowUps: ['Show overdue payoffs', 'Show story arcs'],
    };
  }

  // 4. Arc summary query
  if (normalized.includes('arc') || normalized.includes('arcs')) {
    const activeArc = data.arcs.find((a) => a.status === 'active') || data.arcs[0];
    if (activeArc) {
      return {
        answer:
          `**Current Active Arc: Arc ${activeArc.arcNumber} — ${activeArc.title}**\n\n` +
          `• **Goal:** ${activeArc.goal}\n` +
          `• **Main Conflict:** ${activeArc.mainConflict}\n` +
          `• **Setup:** ${activeArc.beats.setup}\n` +
          `• **Midpoint:** ${activeArc.beats.midpoint}\n` +
          `• **Climax:** ${activeArc.beats.climax}\n` +
          `• **Resolution:** ${activeArc.beats.resolution}`,
        sourceEntities: [{ type: 'arc', id: activeArc.id, name: activeArc.title }],
        suggestedFollowUps: ['Show all chapters in this arc', 'Show characters involved in this arc'],
      };
    }
  }

  // Default fallback response
  return {
    answer:
      `I can query your story bible directly for:\n` +
      `• **Mysteries:** "What unresolved mysteries involve [character]?" or "Show all mysteries"\n` +
      `• **Character development:** "Which characters have no goals?" or "Show character arcs"\n` +
      `• **Foreshadowing:** "What foreshadowing is still unpaid?"\n` +
      `• **Story Arcs:** "Summarize current arc"\n\n` +
      `*(Note: Full LLM generative prompting is primed and ready in this module for future API keys.)*`,
    suggestedFollowUps: [
      'What unresolved mysteries exist?',
      'Which characters have no defined goals?',
      'What foreshadowing is still unpaid?',
      'Summarize current arc',
    ],
  };
}
