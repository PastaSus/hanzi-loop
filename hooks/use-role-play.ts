"use client";

import { useState, useCallback, useRef, useMemo } from "react";
import type { ConversationScenario, DialogueLine } from "@/types";
import { getScenarioById } from "@/lib/conversation/scenarios";
import { db } from "@/lib/db/schema";

export type RolePlayRating = "perfect" | "good" | "missed";

export interface RolePlayRatingRecord {
  lineIndex: number;
  rating: RolePlayRating;
}

const ROLE_PLAY_XP = { perfect: 5, good: 3, missed: 1 } as const;
const XP_SESSION_BONUS = 10;

export function calculateRolePlayXp(ratings: RolePlayRatingRecord[]): number {
  let total = XP_SESSION_BONUS;
  for (const r of ratings) {
    total += ROLE_PLAY_XP[r.rating];
  }
  return total;
}

interface UseRolePlayReturn {
  scenario: ConversationScenario | null;
  selectedRole: string | null;
  setSelectedRole: (role: string) => void;
  userLines: DialogueLine[];
  partnerLines: DialogueLine[];
  currentIndex: number;
  revealed: boolean;
  ratings: RolePlayRatingRecord[];
  score: { perfect: number; good: number; missed: number } | null;
  xpEarned: number | null;
  isComplete: boolean;
  loading: boolean;
  error: string | null;
  revealLine: () => void;
  rateLine: (rating: RolePlayRating) => void;
  startOver: () => void;
}

export function useRolePlay(scenarioId: string): UseRolePlayReturn {
  const scenario = useMemo(
    () => getScenarioById(scenarioId) ?? null,
    [scenarioId],
  );
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [ratings, setRatings] = useState<RolePlayRatingRecord[]>([]);
  const [score, setScore] = useState<{
    perfect: number;
    good: number;
    missed: number;
  } | null>(null);
  const [xpEarned, setXpEarned] = useState<number | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const processingRef = useRef(false);

  const userLines =
    scenario && selectedRole
      ? scenario.dialogues.filter((l) => l.speaker === selectedRole)
      : [];
  const partnerLines =
    scenario && selectedRole
      ? scenario.dialogues.filter((l) => l.speaker !== selectedRole)
      : [];

  const revealLine = useCallback(() => {
    setRevealed(true);
  }, []);

  const rateLine = useCallback(
    async (rating: RolePlayRating) => {
      setError(null); // P7: Clear error at start
      if (processingRef.current) return; // P2: Double-click guard
      processingRef.current = true;

      if (userLines.length === 0) {
        // P5: Guard against empty userLines
        setError("No lines for selected role. Scenario may be misconfigured.");
        processingRef.current = false;
        return;
      }

      const newRatings = [...ratings, { lineIndex: currentIndex, rating }];
      setRatings(newRatings);
      setRevealed(false);

      const totalUserLines = userLines.length;
      if (currentIndex + 1 >= totalUserLines) {
        setLoading(true);
        try {
          const earned = calculateRolePlayXp(newRatings);
          const today = new Date().toISOString().split("T")[0];
          let user = (await db.user.toArray())[0];

          if (!user) {
            // P1: Create user if none exists
            user = {
              id: "default-user",
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              settings: {
                dailyGoal: 20,
                theme: "light",
                onboardingComplete: false,
              },
              syncStatus: "local",
              totalXp: 0,
              currentStreak: 0,
              longestStreak: 0,
              lastPracticeDate: null,
              streakFreezes: 0,
              todayXp: 0,
              todayDate: today,
            };
            await db.user.add(user);
          }

          await db.user.update(user.id, {
            totalXp: (user.totalXp ?? 0) + earned,
            todayXp:
              (user.todayDate ?? "") === today
                ? (user.todayXp ?? 0) + earned
                : earned,
            todayDate: today,
            updatedAt: new Date().toISOString(),
          });

          const perfect = newRatings.filter(
            (r) => r.rating === "perfect",
          ).length;
          const good = newRatings.filter((r) => r.rating === "good").length;
          const missed = newRatings.filter((r) => r.rating === "missed").length;
          setScore({ perfect, good, missed });
          setXpEarned(earned);
          setIsComplete(true);
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to save role-play results",
          );
        } finally {
          setLoading(false);
          processingRef.current = false; // P2: Release guard
        }
      } else {
        setCurrentIndex((i) => i + 1);
        processingRef.current = false; // P2: Release guard for non-completion
      }
    },
    [currentIndex, ratings, userLines.length],
  );

  const startOver = useCallback(() => {
    setSelectedRole(null); // D1: Reset selected role
    setCurrentIndex(0);
    setRevealed(false);
    setRatings([]);
    setScore(null);
    setXpEarned(null);
    setIsComplete(false);
    setError(null);
  }, []);

  return {
    scenario,
    selectedRole,
    setSelectedRole,
    userLines,
    partnerLines,
    currentIndex,
    revealed,
    ratings,
    score,
    xpEarned,
    isComplete,
    loading,
    error,
    revealLine,
    rateLine,
    startOver,
  };
}
