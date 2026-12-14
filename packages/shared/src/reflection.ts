/** Required post-call reflection loop (D12). */

export const QUICK_REFLECTION_VALUES = ['felt_safe', 'okay', 'concern'] as const;
export type QuickReflectionValue = (typeof QUICK_REFLECTION_VALUES)[number];

export const QUICK_REFLECTION_LABELS: Record<QuickReflectionValue, string> = {
  felt_safe: 'Felt safe',
  okay: 'Okay',
  concern: 'Concern',
};

export type ReflectionRecord = {
  sessionId: string;
  raterId: string;
  subjectId: string;
  quick: QuickReflectionValue;
  /** Optional 5-axis detail; omitted for the fast path */
  detail?: Partial<Record<string, number>>;
  stayInTouch?: boolean;
  concernNote?: string;
};

/** Subjects = co-participants + self. */
export function reflectionSubjects(participantIds: string[], selfId: string): string[] {
  const others = participantIds.filter((id) => id !== selfId);
  return [selfId, ...others];
}

export function isReflectionComplete(args: {
  sessionId: string;
  raterId: string;
  participantIds: string[];
  reflections: Pick<ReflectionRecord, 'sessionId' | 'raterId' | 'subjectId' | 'quick'>[];
}): boolean {
  const required = reflectionSubjects(args.participantIds, args.raterId);
  const done = new Set(
    args.reflections
      .filter((r) => r.sessionId === args.sessionId && r.raterId === args.raterId && r.quick)
      .map((r) => r.subjectId),
  );
  return required.every((id) => done.has(id));
}

/** Join is blocked while a pending session has incomplete reflection. */
export function isJoinBlockedByReflection(args: {
  pendingSessionId: string | null | undefined;
  raterId: string;
  participantIds: string[];
  reflections: Pick<ReflectionRecord, 'sessionId' | 'raterId' | 'subjectId' | 'quick'>[];
}): boolean {
  if (!args.pendingSessionId) return false;
  return !isReflectionComplete({
    sessionId: args.pendingSessionId,
    raterId: args.raterId,
    participantIds: args.participantIds,
    reflections: args.reflections,
  });
}

export function remainingReflectionSubjects(args: {
  sessionId: string;
  raterId: string;
  participantIds: string[];
  reflections: Pick<ReflectionRecord, 'sessionId' | 'raterId' | 'subjectId' | 'quick'>[];
}): string[] {
  const required = reflectionSubjects(args.participantIds, args.raterId);
  const done = new Set(
    args.reflections
      .filter((r) => r.sessionId === args.sessionId && r.raterId === args.raterId && r.quick)
      .map((r) => r.subjectId),
  );
  return required.filter((id) => !done.has(id));
}
