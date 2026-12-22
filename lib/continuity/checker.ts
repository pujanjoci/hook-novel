import { StoryBibleData, ContinuityIssue } from '@/types/novel';

export function runContinuityAudit(data: StoryBibleData): ContinuityIssue[] {
  const issues: ContinuityIssue[] = [];
  const {
    project,
    characters,
    chapters,
    arcs,
    mysteries,
    foreshadowing,
    powers,
    plotThreads,
    organizations,
  } = data;

  const projectId = project.id;

  // Map chapter IDs to their order number
  const chapterOrderMap = new Map<string, number>();
  chapters.forEach((c) => {
    chapterOrderMap.set(c.id, c.chapterNumber || c.order);
  });

  // Map arc IDs to arc object
  const arcMap = new Map(arcs.map((a) => [a.id, a]));

  // 1. Chapter belongs to non-existent arc
  chapters.forEach((chap) => {
    if (chap.arcId && !arcMap.has(chap.arcId)) {
      issues.push({
        id: `arc-missing-${chap.id}`,
        severity: 'critical',
        title: `Invalid Arc Assignment`,
        description: `Chapter "${chap.chapterNumber}: ${chap.title}" references an arc that does not exist.`,
        entityType: 'chapter',
        entityId: chap.id,
        targetLink: `/write/projects/${projectId}/chapters/${chap.id}`,
        suggestedAction: 'Reassign this chapter to an existing arc.',
      });
    }
  });

  // 2. Dead character appearing in subsequent chapters
  characters.forEach((char) => {
    if (char.status === 'deceased') {
      // Find all chapters where this character is in mainCharacterIds or is POV
      const appearingChapters = chapters
        .filter((c) => c.povCharacterId === char.id || c.mainCharacterIds?.includes(char.id))
        .sort((a, b) => a.chapterNumber - b.chapterNumber);

      // If marked deceased, but appears in multiple chapters or later chapters without explanation
      if (appearingChapters.length > 1) {
        const lastChap = appearingChapters[appearingChapters.length - 1];
        issues.push({
          id: `dead-char-appears-${char.id}`,
          severity: 'critical',
          title: `Deceased Character Appears Later`,
          description: `${char.name} is marked as deceased, but is listed in Chapter ${lastChap.chapterNumber} ("${lastChap.title}"). Verify if this is a flashback or continuity error.`,
          entityType: 'character',
          entityId: char.id,
          targetLink: `/write/projects/${projectId}/characters/${char.id}`,
          suggestedAction: 'Ensure chapter notes specify a flashback or update character status.',
        });
      }
    }
  });

  // 3. Foreshadowing payoff before setup
  foreshadowing.forEach((fore) => {
    if (fore.firstAppearanceChapterId && fore.plannedPayoffChapterId) {
      const introNum = chapterOrderMap.get(fore.firstAppearanceChapterId);
      const payoffNum = chapterOrderMap.get(fore.plannedPayoffChapterId);

      if (introNum !== undefined && payoffNum !== undefined && payoffNum < introNum) {
        issues.push({
          id: `foreshadow-order-${fore.id}`,
          severity: 'critical',
          title: `Foreshadowing Payoff Precedes Setup`,
          description: `Foreshadowing "${fore.detail.slice(0, 45)}..." is planned to pay off in Chapter ${payoffNum}, but was first introduced in Chapter ${introNum}.`,
          entityType: 'foreshadowing',
          entityId: fore.id,
          targetLink: `/write/projects/${projectId}/foreshadowing`,
          suggestedAction: 'Adjust planned payoff chapter to a chapter after its introduction.',
        });
      }
    }

    if (fore.status === 'paid_off' && !fore.actualPayoffChapterId) {
      issues.push({
        id: `foreshadow-unmarked-payoff-${fore.id}`,
        severity: 'warning',
        title: `Paid Off Foreshadowing Lacks Chapter`,
        description: `Foreshadowing "${fore.detail.slice(0, 45)}..." is marked "Paid Off" but no actual payoff chapter is recorded.`,
        entityType: 'foreshadowing',
        entityId: fore.id,
        targetLink: `/write/projects/${projectId}/foreshadowing`,
        suggestedAction: 'Assign the chapter where the payoff was executed.',
      });
    }
  });

  // 4. Mystery solved before reveal chapter or solved without explanation
  mysteries.forEach((myst) => {
    if (myst.status === 'solved' && (!myst.actualExplanation || myst.actualExplanation.trim().length === 0)) {
      issues.push({
        id: `mystery-no-explanation-${myst.id}`,
        severity: 'critical',
        title: `Solved Mystery Missing Explanation`,
        description: `Mystery "${myst.name}" is marked as solved, but has no actual explanation documented in the story bible.`,
        entityType: 'mystery',
        entityId: myst.id,
        targetLink: `/write/projects/${projectId}/mysteries`,
        suggestedAction: 'Document the truth/resolution behind this mystery.',
      });
    }

    if (myst.introductionChapterId && myst.revealChapterId) {
      const introNum = chapterOrderMap.get(myst.introductionChapterId);
      const revealNum = chapterOrderMap.get(myst.revealChapterId);
      if (introNum !== undefined && revealNum !== undefined && revealNum < introNum) {
        issues.push({
          id: `mystery-order-${myst.id}`,
          severity: 'critical',
          title: `Mystery Revealed Before Introduction`,
          description: `Mystery "${myst.name}" has reveal chapter (${revealNum}) earlier than introduction chapter (${introNum}).`,
          entityType: 'mystery',
          entityId: myst.id,
          targetLink: `/write/projects/${projectId}/mysteries`,
          suggestedAction: 'Fix the introduction or reveal chapter number.',
        });
      }
    }
  });

  // 5. Character without defined goals
  characters.forEach((char) => {
    if (!char.shortTermGoal && !char.longTermGoal && char.importance !== 'minor') {
      issues.push({
        id: `char-no-goals-${char.id}`,
        severity: 'warning',
        title: `Character Lacks Defined Goals`,
        description: `${char.name} (${char.role}) has neither short-term nor long-term goals specified.`,
        entityType: 'character',
        entityId: char.id,
        targetLink: `/write/projects/${projectId}/characters/${char.id}`,
        suggestedAction: 'Define what this character actively desires or pursues.',
      });
    }

    if (!char.arcCrisis && !char.arcTransformation && (char.role === 'protagonist' || char.role === 'deuteragonist')) {
      issues.push({
        id: `lead-no-arc-${char.id}`,
        severity: 'warning',
        title: `Lead Character Arc Incomplete`,
        description: `${char.name} is a key protagonist/deuteragonist but has no arc crisis or transformation stages mapped.`,
        entityType: 'character',
        entityId: char.id,
        targetLink: `/write/projects/${projectId}/characters/${char.id}`,
        suggestedAction: 'Map out the character arc crisis and transformation milestones.',
      });
    }
  });

  // 6. Duplicate character names
  const charNameMap = new Map<string, string[]>();
  characters.forEach((c) => {
    const lower = c.name.trim().toLowerCase();
    const existing = charNameMap.get(lower) || [];
    existing.push(c.id);
    charNameMap.set(lower, existing);
  });
  charNameMap.forEach((ids, name) => {
    if (ids.length > 1) {
      issues.push({
        id: `duplicate-name-${name}`,
        severity: 'warning',
        title: `Duplicate Character Name`,
        description: `Multiple characters share the name "${name}". This may cause confusion for readers.`,
        entityType: 'character',
        entityId: ids[0],
        targetLink: `/write/projects/${projectId}/characters/${ids[0]}`,
        suggestedAction: 'Rename one of the characters to keep identities distinct.',
      });
    }
  });

  // 7. Power without defined weakness or cost
  powers.forEach((p) => {
    if (!p.weakness && !p.cost) {
      issues.push({
        id: `power-no-cost-${p.id}`,
        severity: 'warning',
        title: `Unbounded Power System Rule`,
        description: `Power "${p.name}" has neither a stated weakness nor an energy/biological cost. Unchecked powers cause pacing issues.`,
        entityType: 'power',
        entityId: p.id,
        targetLink: `/write/projects/${projectId}/powers`,
        suggestedAction: 'Define the cost, risk, or counter for this power.',
      });
    }
  });

  // 8. Unresolved plot threads in completed arcs
  plotThreads.forEach((pt) => {
    if ((pt.status === 'active' || pt.status === 'escalating') && !pt.plannedResolutionChapterId) {
      issues.push({
        id: `plot-thread-no-plan-${pt.id}`,
        severity: 'info',
        title: `Plot Thread Without Target Resolution`,
        description: `Plot thread "${pt.name}" is currently ${pt.status} but has no planned resolution chapter scheduled.`,
        entityType: 'plotThread',
        entityId: pt.id,
        targetLink: `/write/projects/${projectId}/plot-threads`,
        suggestedAction: 'Estimate which chapter or arc this thread will culminate in.',
      });
    }
  });

  // 9. Chapter without purpose
  chapters.forEach((chap) => {
    if (!chap.purpose || chap.purpose.trim().length === 0) {
      issues.push({
        id: `chapter-no-purpose-${chap.id}`,
        severity: 'info',
        title: `Chapter Purpose Undefined`,
        description: `Chapter ${chap.chapterNumber} ("${chap.title}") has no specified narrative purpose.`,
        entityType: 'chapter',
        entityId: chap.id,
        targetLink: `/write/projects/${projectId}/chapters/${chap.id}`,
        suggestedAction: 'Answer: "What must this chapter accomplish in the novel?"',
      });
    }
  });

  // 10. Organization with no goals or purpose
  organizations.forEach((org) => {
    if (!org.purpose) {
      issues.push({
        id: `org-no-purpose-${org.id}`,
        severity: 'info',
        title: `Organization Without Purpose`,
        description: `Organization "${org.name}" has no purpose defined.`,
        entityType: 'organization',
        entityId: org.id,
        targetLink: `/write/projects/${projectId}/organizations`,
        suggestedAction: 'Detail the reason this organization exists in the story.',
      });
    }
  });

  return issues;
}
