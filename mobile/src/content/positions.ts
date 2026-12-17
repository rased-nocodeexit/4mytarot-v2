/**
 * Position ids of each spread (LAYOUTS in the website's src/features/reading/logic.ts). The
 * reading API identifies positions by these ids; the content snapshot carries them as
 * `positions[].id`, this table is only the fallback for a snapshot without them.
 */
const LAYOUT_POSITIONS: Record<string, readonly string[]> = {
  basic: ['past', 'present', 'future'],
  loveCross: ['you', 'partner', 'connection', 'challenge', 'outcome'],
  celticCross: ['situation', 'obstacle', 'foundation', 'recentPast', 'potential'],
  celticCross10: ['situation', 'obstacle', 'foundation', 'recentPast', 'potential', 'nearFuture', 'self', 'environment', 'hopesFears', 'finalOutcome'],
  decisionMirror: ['chance', 'risk', 'blockade'],
  fourElements: ['fire', 'water', 'air', 'earth'],
  dreamInterpretation: ['dreamMessage', 'hiddenFeeling', 'wakingLife'],
  horseshoe: ['past', 'present', 'hiddenInfluences', 'obstacles', 'environment', 'advice', 'outcome'],
  chakra: ['root', 'sacral', 'solarPlexus', 'heart', 'throat', 'thirdEye', 'crown'],
  shadowWork: ['shadow', 'origin', 'trigger', 'hiddenGift', 'integration'],
  careerGuidance: ['currentPosition', 'strengths', 'careerObstacles', 'opportunities', 'nextStep'],
  treeOfLife: ['keter', 'chokmah', 'binah', 'chesed', 'geburah', 'tiphareth', 'netzach', 'hod', 'yesod', 'malkuth'],
  astroHouses: ['house1', 'house2', 'house3', 'house4', 'house5', 'house6', 'house7', 'house8', 'house9', 'house10', 'house11', 'house12'],
};

/** The id of position `index` of a spread ("pos<n>" when unknown: such a reading stays local). */
export function positionId(spreadId: string, index: number, fromContent?: string): string {
  return fromContent ?? LAYOUT_POSITIONS[spreadId]?.[index] ?? `pos${index + 1}`;
}

/** True when the API knows this spread's positions (personal interpretation, saving to the account). */
export const isKnownLayout = (spreadId: string) => spreadId in LAYOUT_POSITIONS;
