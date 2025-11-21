import { useEffect, useMemo, useRef, useState } from "react";
import { addDays, formatISO, subDays } from "date-fns";

export type WorkoutIntensity = "Low" | "Moderate" | "High";

export type Workout = {
  id: string;
  date: string;
  type: "Strength" | "Cardio" | "Mobility" | "Recovery";
  duration: number;
  calories: number;
  intensity: WorkoutIntensity;
  notes?: string;
};

export type NutritionEntry = {
  id: string;
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
};

export type BodyMetric = {
  id: string;
  date: string;
  weight: number;
  bodyFat: number;
  restingHeartRate: number;
};

export type DailyReadiness = {
  date: string;
  steps: number;
  sleepHours: number;
  hydrationMl: number;
  mood: "Energized" | "Balanced" | "Tired";
};

type FitnessState = {
  workouts: Workout[];
  nutrition: NutritionEntry[];
  metrics: BodyMetric[];
  readiness: DailyReadiness;
};

const STORAGE_KEY = "pulse-track:v1";

const defaultState = (): FitnessState => {
  const today = new Date();
  return {
    workouts: [
      {
        id: "w-1",
        date: formatISO(subDays(today, 1), { representation: "date" }),
        type: "Strength",
        duration: 52,
        calories: 438,
        intensity: "High",
        notes: "Upper body push + core finisher",
      },
      {
        id: "w-2",
        date: formatISO(subDays(today, 2), { representation: "date" }),
        type: "Cardio",
        duration: 38,
        calories: 312,
        intensity: "Moderate",
        notes: "Tempo run with negative split",
      },
      {
        id: "w-3",
        date: formatISO(subDays(today, 3), { representation: "date" }),
        type: "Mobility",
        duration: 25,
        calories: 120,
        intensity: "Low",
        notes: "Yoga flow and hip openers",
      },
    ],
    nutrition: [
      {
        id: "n-1",
        date: formatISO(today, { representation: "date" }),
        calories: 2240,
        protein: 165,
        carbs: 210,
        fats: 72,
      },
      {
        id: "n-2",
        date: formatISO(subDays(today, 1), { representation: "date" }),
        calories: 2380,
        protein: 172,
        carbs: 225,
        fats: 78,
      },
      {
        id: "n-3",
        date: formatISO(subDays(today, 2), { representation: "date" }),
        calories: 2100,
        protein: 150,
        carbs: 190,
        fats: 70,
      },
    ],
    metrics: Array.from({ length: 8 }).map((_, index) => {
      const date = subDays(today, 7 - index);
      return {
        id: `m-${index}`,
        date: formatISO(date, { representation: "date" }),
        weight: 182 - index * 0.6,
        bodyFat: 18.5 - index * 0.2,
        restingHeartRate: 62 - (index % 3),
      };
    }),
    readiness: {
      date: formatISO(today, { representation: "date" }),
      steps: 8940,
      sleepHours: 7.4,
      hydrationMl: 2550,
      mood: "Balanced",
    },
  };
};

export function useFitnessData() {
  const [state, setState] = useState<FitnessState>(() => defaultState());
  const hasLoadedFromStorage = useRef(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as FitnessState;
        setState(parsed);
      }
    } catch (error) {
      console.error("Failed to recover fitness data", error);
    } finally {
      hasLoadedFromStorage.current = true;
    }
  }, []);

  useEffect(() => {
    if (!hasLoadedFromStorage.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Failed to persist fitness data", error);
    }
  }, [state]);

  const addWorkout = (workout: Workout) =>
    setState((prev) => ({
      ...prev,
      workouts: [workout, ...prev.workouts].sort((a, b) =>
        a.date < b.date ? 1 : -1,
      ),
    }));

  const removeWorkout = (id: string) =>
    setState((prev) => ({
      ...prev,
      workouts: prev.workouts.filter((item) => item.id !== id),
    }));

  const addNutrition = (entry: NutritionEntry) =>
    setState((prev) => ({
      ...prev,
      nutrition: [entry, ...prev.nutrition].sort((a, b) =>
        a.date < b.date ? 1 : -1,
      ),
    }));

  const addMetric = (metric: BodyMetric) =>
    setState((prev) => {
      const existingDates = new Set(prev.metrics.map((item) => item.date));
      const metrics = existingDates.has(metric.date)
        ? prev.metrics.map((item) =>
            item.date === metric.date ? metric : item,
          )
        : [...prev.metrics, metric];
      return {
        ...prev,
        metrics: metrics.sort((a, b) => (a.date < b.date ? -1 : 1)),
      };
    });

  const updateReadiness = (readiness: DailyReadiness) =>
    setState((prev) => ({
      ...prev,
      readiness,
    }));

  const weeklyWorkoutSummary = useMemo(() => {
    const today = new Date(state.readiness.date);
    const start = subDays(today, 6);
    const entries = state.workouts.filter((workout) => {
      const date = new Date(workout.date);
      return date >= start && date <= today;
    });
    const byDay: Record<string, Workout[]> = {};
    entries.forEach((workout) => {
      if (!byDay[workout.date]) {
        byDay[workout.date] = [];
      }
      byDay[workout.date].push(workout);
    });

    const days = Array.from({ length: 7 }).map((_, index) => {
      const day = addDays(start, index);
      const key = formatISO(day, { representation: "date" });
      const workouts = byDay[key] ?? [];
      return {
        date: key,
        duration: workouts.reduce((total, item) => total + item.duration, 0),
        sessions: workouts.length,
        calories: workouts.reduce((total, item) => total + item.calories, 0),
      };
    });

    return {
      totalSessions: entries.length,
      totalMinutes: entries.reduce(
        (total, workout) => total + workout.duration,
        0,
      ),
      totalCalories: entries.reduce(
        (total, workout) => total + workout.calories,
        0,
      ),
      days,
    };
  }, [state.workouts, state.readiness.date]);

  const recentNutrition = useMemo(() => state.nutrition.slice(0, 5), [
    state.nutrition,
  ]);

  return {
    state,
    addWorkout,
    removeWorkout,
    addNutrition,
    addMetric,
    updateReadiness,
    weeklyWorkoutSummary,
    recentNutrition,
  };
}
