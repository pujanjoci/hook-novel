import { StoryBibleData, StoryHealthMetrics } from '@/types/novel';
import { runContinuityAudit } from './continuity/checker';

export function calculateStoryHealth(data: StoryBibleData): StoryHealthMetrics {
  const {
    project,
    characters,
    chapters,
    mysteries,
    foreshadowing,
    plotThreads,
    powerSystem,
    locations,
    lore,
    worldOverview,
  } = data;

  const totalChapters = chapters.length;
  const targetChapters = project.targetChapters || 50;

  // 1. Plot progression score (0-100)
  // Considers chapters drafted/final and planned arcs
  const completedChapters = chapters.filter(
    (c) => c.status === 'final' || c.status === 'revised' || c.status === 'drafted'
  ).length;
  const draftingChapters = chapters.filter((c) => c.status === 'drafting').length;
  const effectiveChapterProgress = completedChapters + draftingChapters * 0.5;
  const plotProgressionScore = Math.min(
    100,
    Math.round((effectiveChapterProgress / Math.max(1, targetChapters)) * 100)
  );

  // 2. Character depth score (0-100)
  let characterDepthScore = 0;
  if (characters.length > 0) {
    let characterPoints = 0;
    const maxCharPoints = characters.length * 5;
    characters.forEach((char) => {
      if (char.shortTermGoal || char.longTermGoal) characterPoints += 1;
      if (char.traits && char.traits.length >= 2) characterPoints += 1;
      if (char.arcBeginning || char.arcCrisis) characterPoints += 1;
      if (char.secrets && char.secrets.length > 0) characterPoints += 1;
      if (char.weaknesses && char.weaknesses.length > 0) characterPoints += 1;
    });
    characterDepthScore = Math.min(
      100,
      Math.round((characterPoints / maxCharPoints) * 100)
    );
  }

  // 3. Worldbuilding fullness score (0-100)
  let worldPoints = 0;
  if (worldOverview.history?.length > 30) worldPoints += 15;
  if (worldOverview.geography?.length > 30) worldPoints += 15;
  if (worldOverview.technology?.length > 20) worldPoints += 15;
  if (worldOverview.supernaturalRules?.length > 20) worldPoints += 15;
  if (powerSystem.rules?.length > 0) worldPoints += 10;
  if (powerSystem.limitations?.length > 0) worldPoints += 10;
  if (locations.length >= 2) worldPoints += 10;
  if (lore.length >= 2) worldPoints += 10;
  const worldbuildingScore = Math.min(100, worldPoints);

  // 4. Mystery progression score (0 if no mysteries)
  const totalMysteries = mysteries.length;
  let mysteryProgressionScore = 0;
  if (totalMysteries > 0) {
    const solvedOrDeveloping = mysteries.filter(
      (m) => m.status === 'developing' || m.status === 'partially_revealed' || m.status === 'solved'
    ).length;
    mysteryProgressionScore = Math.round((solvedOrDeveloping / totalMysteries) * 100);
  }

  // 5. Foreshadowing health score (0 if no foreshadowing)
  const totalForeshadowing = foreshadowing.length;
  let foreshadowingHealthScore = 0;
  if (totalForeshadowing > 0) {
    const healthyCount = foreshadowing.filter(
      (f) => f.status === 'planted' || f.status === 'reinforced' || f.status === 'paid_off'
    ).length;
    const missedCount = foreshadowing.filter((f) => f.status === 'missed').length;
    foreshadowingHealthScore = Math.max(
      0,
      Math.min(100, Math.round(((healthyCount - missedCount * 0.5) / totalForeshadowing) * 100))
    );
  }

  // 6. Pacing score (0 if no chapters)
  let pacingScore = 0;
  if (totalChapters > 0) {
    const withPurpose = chapters.filter((c) => c.purpose && c.purpose.length > 10).length;
    const withEvents = chapters.filter((c) => c.chronologicalEvents && c.chronologicalEvents.length > 0).length;
    const withCliffhanger = chapters.filter((c) => c.cliffhanger && c.cliffhanger.length > 10).length;
    pacingScore = Math.round(
      ((withPurpose * 0.4 + withEvents * 0.3 + withCliffhanger * 0.3) / totalChapters) * 100
    );
  }

  // Count active stats
  const unresolvedMysteriesCount = mysteries.filter((m) => m.status !== 'solved' && m.status !== 'abandoned').length;
  const unpaidForeshadowingCount = foreshadowing.filter((f) => f.status === 'planted' || f.status === 'reinforced').length;
  
  // Overdue: If current drafted chapters is past plannedPayoffChapterId
  const lastChapterNum = chapters.reduce((max, c) => Math.max(max, c.chapterNumber), 0);
  const overdueForeshadowingCount = foreshadowing.filter((f) => {
    if (f.status === 'paid_off' || !f.plannedPayoffChapterId) return false;
    const payoffChap = chapters.find((c) => c.id === f.plannedPayoffChapterId);
    return Boolean(payoffChap && payoffChap.chapterNumber < lastChapterNum);
  }).length;

  const activeThreadsCount = plotThreads.filter((pt) => pt.status === 'active' || pt.status === 'escalating').length;

  const issues = runContinuityAudit(data);
  const continuityIssuesCount = issues.length;

  return {
    plotProgressionScore,
    characterDepthScore,
    worldbuildingScore,
    mysteryProgressionScore,
    foreshadowingHealthScore,
    pacingScore,
    totalPlannedChapters: totalChapters,
    draftedOrFinalChapters: completedChapters,
    unresolvedMysteriesCount,
    unpaidForeshadowingCount,
    overdueForeshadowingCount,
    activeThreadsCount,
    continuityIssuesCount,
  };
}
