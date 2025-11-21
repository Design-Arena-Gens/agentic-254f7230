"use client";

import {
  Activity,
  Apple,
  Flame,
  Footprints,
  LucideIcon,
  MoonStar,
  Scale,
  Sparkles,
  UtensilsCrossed,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format, parseISO } from "date-fns";

import { SectionCard } from "@/components/section-card";
import { StatCard } from "@/components/stat-card";
import {
  BodyMetric,
  DailyReadiness,
  NutritionEntry,
  Workout,
  WorkoutIntensity,
  useFitnessData,
} from "@/hooks/useFitnessData";

type InputChange = ChangeEvent<HTMLInputElement | HTMLSelectElement>;
type TextareaChange = ChangeEvent<HTMLTextAreaElement>;

const intensityOptions: WorkoutIntensity[] = ["Low", "Moderate", "High"];
const workoutTypes: Workout["type"][] = [
  "Strength",
  "Cardio",
  "Mobility",
  "Recovery",
];

const moodOptions: DailyReadiness["mood"][] = [
  "Energized",
  "Balanced",
  "Tired",
];

const formatDateLabel = (date: string) => format(parseISO(date), "EEE");

const createId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

export default function Home() {
  const {
    state,
    addWorkout,
    removeWorkout,
    addNutrition,
    addMetric,
    updateReadiness,
    weeklyWorkoutSummary,
    recentNutrition,
  } = useFitnessData();

  const [workoutForm, setWorkoutForm] = useState({
    date: state.readiness.date,
    type: workoutTypes[0],
    duration: 45,
    calories: 320,
    intensity: intensityOptions[1],
    notes: "",
  });

  const [nutritionForm, setNutritionForm] = useState({
    date: state.readiness.date,
    calories: 2200,
    protein: 160,
    carbs: 210,
    fats: 70,
  });

  const [metricsForm, setMetricsForm] = useState({
    date: state.readiness.date,
    weight: state.metrics.at(-1)?.weight ?? 180,
    bodyFat: state.metrics.at(-1)?.bodyFat ?? 18,
    restingHeartRate: state.metrics.at(-1)?.restingHeartRate ?? 62,
  });

  const [readinessForm, setReadinessForm] = useState({
    date: state.readiness.date,
    steps: state.readiness.steps,
    sleepHours: state.readiness.sleepHours,
    hydrationMl: state.readiness.hydrationMl,
    mood: state.readiness.mood,
  });

  const weeklyIntensityScore = useMemo(() => {
    if (!weeklyWorkoutSummary.totalSessions) return 0;
    const intensityMap: Record<WorkoutIntensity, number> = {
      Low: 1,
      Moderate: 2,
      High: 3,
    };
    const total = state.workouts
      .slice(0, weeklyWorkoutSummary.totalSessions)
      .reduce((sum, workout) => sum + intensityMap[workout.intensity], 0);
    return Math.round((total / weeklyWorkoutSummary.totalSessions) * 100) / 100;
  }, [state.workouts, weeklyWorkoutSummary.totalSessions]);

  const macroAverages = useMemo(() => {
    if (!recentNutrition.length) return { calories: 0, protein: 0, carbs: 0, fats: 0 };
    const totals = recentNutrition.reduce(
      (acc, entry) => ({
        calories: acc.calories + entry.calories,
        protein: acc.protein + entry.protein,
        carbs: acc.carbs + entry.carbs,
        fats: acc.fats + entry.fats,
      }),
      { calories: 0, protein: 0, carbs: 0, fats: 0 },
    );
    return {
      calories: Math.round(totals.calories / recentNutrition.length),
      protein: Math.round(totals.protein / recentNutrition.length),
      carbs: Math.round(totals.carbs / recentNutrition.length),
      fats: Math.round(totals.fats / recentNutrition.length),
    };
  }, [recentNutrition]);

  const readinessScore = useMemo(() => {
    const stepScore = Math.min(readinessForm.steps / 10000, 1);
    const sleepScore = Math.min(readinessForm.sleepHours / 8, 1);
    const hydrationScore = Math.min(readinessForm.hydrationMl / 3000, 1);
    const base =
      ((stepScore + sleepScore + hydrationScore) / 3) *
      (readinessForm.mood === "Energized"
        ? 1.1
        : readinessForm.mood === "Balanced"
          ? 1
          : 0.85);
    return Math.round(Math.min(base, 1) * 100);
  }, [readinessForm]);

  const weightTrendData = useMemo(
    () =>
      state.metrics.map((metric) => ({
        date: metric.date,
        label: format(parseISO(metric.date), "MMM d"),
        weight: metric.weight,
        bodyFat: Math.round(metric.bodyFat * 10) / 10,
      })),
    [state.metrics],
  );

  const readinessTrendData = useMemo(
    () =>
      weeklyWorkoutSummary.days.map((day) => ({
        date: day.date,
        label: formatDateLabel(day.date),
        minutes: day.duration,
        calories: day.calories,
      })),
    [weeklyWorkoutSummary.days],
  );

  const handleWorkoutChange = (event: InputChange | TextareaChange) => {
    const { name, value } = event.target;
    setWorkoutForm((prev) => ({
      ...prev,
      [name]:
        name === "duration" || name === "calories" ? Number(value) : value,
    }));
  };

  const handleNutritionChange = (event: InputChange) => {
    const { name, value } = event.target;
    setNutritionForm((prev) => ({
      ...prev,
      [name]: Number(value),
    }));
  };

  const handleMetricsChange = (event: InputChange) => {
    const { name, value } = event.target;
    setMetricsForm((prev) => ({
      ...prev,
      [name]: name === "date" ? value : Number(value),
    }));
  };

  const handleReadinessChange = (event: InputChange) => {
    const { name, value } = event.target;
    setReadinessForm((prev) => ({
      ...prev,
      [name]:
        name === "mood"
          ? (value as DailyReadiness["mood"])
          : name === "date"
            ? value
            : Number(value),
    }));
  };

  const handleWorkoutSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload: Workout = {
      id: createId(),
      date: workoutForm.date,
      type: workoutForm.type,
      duration: workoutForm.duration,
      calories: workoutForm.calories,
      intensity: workoutForm.intensity,
      notes: workoutForm.notes,
    };
    addWorkout(payload);
    setWorkoutForm((prev) => ({
      ...prev,
      duration: 45,
      calories: 320,
      notes: "",
    }));
  };

  const handleNutritionSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload: NutritionEntry = {
      id: createId(),
      date: nutritionForm.date,
      calories: nutritionForm.calories,
      protein: nutritionForm.protein,
      carbs: nutritionForm.carbs,
      fats: nutritionForm.fats,
    };
    addNutrition(payload);
  };

  const handleMetricsSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload: BodyMetric = {
      id: createId(),
      date: metricsForm.date,
      weight: metricsForm.weight,
      bodyFat: metricsForm.bodyFat,
      restingHeartRate: metricsForm.restingHeartRate,
    };
    addMetric(payload);
  };

  const handleReadinessSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload: DailyReadiness = {
      date: readinessForm.date,
      steps: readinessForm.steps,
      sleepHours: readinessForm.sleepHours,
      hydrationMl: readinessForm.hydrationMl,
      mood: readinessForm.mood,
    };
    updateReadiness(payload);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 pb-16 pt-8 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6">
        <header className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-400">
                PulseTrack
              </p>
              <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
                Your personal fitness mission control
              </h1>
              <p className="mt-2 max-w-2xl text-base text-slate-500 dark:text-slate-400">
                Log workouts, monitor macros, and visualize your progress with a
                single interactive dashboard. Data is safely stored in your
                browser so you have full ownership.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <InsightBadge
                icon={Sparkles}
                label="Readiness"
                value={`${readinessScore}%`}
              />
              <InsightBadge
                icon={Activity}
                label="Weekly Sessions"
                value={`${weeklyWorkoutSummary.totalSessions}`}
              />
              <InsightBadge
                icon={Flame}
                label="Cals Burned"
                value={`${weeklyWorkoutSummary.totalCalories}`}
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="rounded-full border border-slate-200 px-3 py-1 dark:border-slate-800">
              Data resets with browser storage
            </span>
            <Link
              href="https://github.com/vercel/next.js"
              target="_blank"
              className="rounded-full border border-slate-200 px-3 py-1 transition hover:border-slate-400 hover:text-slate-500 dark:border-slate-800 dark:hover:border-slate-600 dark:hover:text-slate-200"
            >
              Built with Next.js 14
            </Link>
          </div>
        </header>

        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Weekly Minutes"
            value={`${weeklyWorkoutSummary.totalMinutes} min`}
            change={{
              value: `${Math.max(
                weeklyWorkoutSummary.totalMinutes - 150,
                0,
              )} min above goal`,
              isPositive: weeklyWorkoutSummary.totalMinutes >= 150,
            }}
            icon={<Activity className="h-6 w-6" />}
            description="Last 7 days of training volume"
          />
          <StatCard
            title="Intensity Score"
            value={`${weeklyIntensityScore.toFixed(2)}`}
            change={{
              value: "Goal ≥ 2.2",
              isPositive: weeklyIntensityScore >= 2.2,
            }}
            icon={<Flame className="h-6 w-6" />}
            description="Average session intensity"
          />
          <StatCard
            title="Avg Daily Intake"
            value={`${macroAverages.calories} kcal`}
            change={{
              value: `${macroAverages.protein}g protein`,
              isPositive: macroAverages.protein >= 150,
            }}
            icon={<Apple className="h-6 w-6" />}
            description="Based on last 5 entries"
          />
          <StatCard
            title="Body Weight"
            value={`${state.metrics.at(-1)?.weight ?? 0} lbs`}
            change={{
              value: `${state.metrics.at(-1)?.bodyFat ?? 0}% body fat`,
              isPositive: (state.metrics.at(-2)?.weight ?? 0) >
                (state.metrics.at(-1)?.weight ?? 0),
            }}
            icon={<Scale className="h-6 w-6" />}
            description="Latest body composition"
          />
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <SectionCard
            title="Session timeline"
            description="Minutes trained and calories burned across the week."
          >
            <div className="h-72 w-full">
              <ResponsiveContainer>
                <ComposedChart data={readinessTrendData}>
                  <defs>
                    <linearGradient id="colorMinutes" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-slate-100 dark:stroke-slate-800" />
                  <XAxis
                    dataKey="label"
                    stroke="#94a3b8"
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    tickLine={false}
                    axisLine={false}
                    width={40}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 16,
                      borderColor: "#e2e8f0",
                      background: "white",
                    }}
                    formatter={(value: number, name) => [
                      name === "minutes" ? `${value} min` : `${value} kcal`,
                      name === "minutes" ? "Minutes" : "Calories",
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="minutes"
                    stroke="#0284c7"
                    fill="url(#colorMinutes)"
                    strokeWidth={3}
                  />
                  <Bar
                    dataKey="calories"
                    fill="#f97316"
                    fillOpacity={0.85}
                    radius={[8, 8, 8, 8]}
                    barSize={24}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>
          <SectionCard
            title="Body composition"
            description="Weight and body fat trend over the last week."
          >
            <div className="h-72 w-full">
              <ResponsiveContainer>
                <BarChart data={weightTrendData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-slate-100 dark:stroke-slate-800"
                  />
                  <XAxis
                    dataKey="label"
                    stroke="#94a3b8"
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    stroke="#94a3b8"
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="#94a3b8"
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 16,
                      borderColor: "#e2e8f0",
                      background: "white",
                    }}
                    formatter={(value: number, name) => [
                      name === "weight" ? `${value} lbs` : `${value}%`,
                      name === "weight" ? "Weight" : "Body Fat",
                    ]}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="weight"
                    fill="#6366f1"
                    radius={[10, 10, 0, 0]}
                  />
                  <Area
                    yAxisId="right"
                    type="monotone"
                    dataKey="bodyFat"
                    stroke="#f97316"
                    fill="#f97316"
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
          <SectionCard
            title="Log a workout"
            description="Capture strength, cardio, or recovery sessions instantly."
          >
            <form onSubmit={handleWorkoutSubmit} className="grid gap-4 lg:grid-cols-2">
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                Date
                <input
                  name="date"
                  type="date"
                  value={workoutForm.date}
                  onChange={handleWorkoutChange}
                  className="rounded-2xl border border-slate-200 px-4 py-2.5 text-base text-slate-700 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  required
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                Type
                <select
                  name="type"
                  value={workoutForm.type}
                  onChange={handleWorkoutChange}
                  className="rounded-2xl border border-slate-200 px-4 py-2.5 text-base text-slate-700 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  required
                >
                  {workoutTypes.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                Duration (min)
                <input
                  name="duration"
                  type="number"
                  min={5}
                  max={240}
                  value={workoutForm.duration}
                  onChange={handleWorkoutChange}
                  className="rounded-2xl border border-slate-200 px-4 py-2.5 text-base text-slate-700 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  required
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                Estimated calories
                <input
                  name="calories"
                  type="number"
                  min={10}
                  value={workoutForm.calories}
                  onChange={handleWorkoutChange}
                  className="rounded-2xl border border-slate-200 px-4 py-2.5 text-base text-slate-700 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  required
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                Intensity
                <select
                  name="intensity"
                  value={workoutForm.intensity}
                  onChange={handleWorkoutChange}
                  className="rounded-2xl border border-slate-200 px-4 py-2.5 text-base text-slate-700 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  required
                >
                  {intensityOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </label>
              <label className="lg:col-span-2 flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                Notes
                <textarea
                  name="notes"
                  value={workoutForm.notes}
                  onChange={handleWorkoutChange}
                  placeholder="What made this session unique?"
                  className="min-h-24 rounded-2xl border border-slate-200 px-4 py-3 text-base text-slate-700 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </label>
              <div className="lg:col-span-2 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow transition hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                >
                  <Activity className="h-4 w-4" />
                  Save workout
                </button>
              </div>
            </form>
          </SectionCard>

          <SectionCard
            title="Today&apos;s readiness"
            description="Keep the pillars of recovery in balance."
          >
            <form onSubmit={handleReadinessSubmit} className="grid gap-4">
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                Date
                <input
                  type="date"
                  name="date"
                  value={readinessForm.date}
                  onChange={handleReadinessChange}
                  className="rounded-2xl border border-slate-200 px-4 py-2.5 text-base text-slate-700 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  required
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-3">
                <MetricInput
                  icon={Footprints}
                  label="Steps"
                  name="steps"
                  value={readinessForm.steps}
                  onChange={handleReadinessChange}
                  suffix="steps"
                />
                <MetricInput
                  icon={MoonStar}
                  label="Sleep"
                  name="sleepHours"
                  value={readinessForm.sleepHours}
                  onChange={handleReadinessChange}
                  step="0.1"
                  suffix="hrs"
                />
                <MetricInput
                  icon={UtensilsCrossed}
                  label="Hydration"
                  name="hydrationMl"
                  value={readinessForm.hydrationMl}
                  onChange={handleReadinessChange}
                  suffix="ml"
                />
              </div>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                Mood
                <select
                  name="mood"
                  value={readinessForm.mood}
                  onChange={handleReadinessChange}
                  className="rounded-2xl border border-slate-200 px-4 py-2.5 text-base text-slate-700 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  required
                >
                  {moodOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </label>
              <div className="flex justify-between rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                <span className="font-medium uppercase tracking-wide">
                  Readiness score
                </span>
                <span className="text-lg font-semibold text-slate-900 dark:text-white">
                  {readinessScore}%
                </span>
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow hover:bg-emerald-400"
              >
                Update readiness
              </button>
            </form>
          </SectionCard>
        </section>

        <section className="grid gap-6 xl:grid-cols-2">
          <SectionCard
            title="Recent workouts"
            description="Track the story behind each session."
          >
            <ul className="space-y-4">
              {state.workouts.slice(0, 6).map((workout) => (
                <li
                  key={workout.id}
                  className="flex flex-col gap-2 rounded-2xl border border-slate-100 bg-slate-50/60 px-5 py-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 md:flex-row md:items-center md:justify-between"
                >
                  <div className="flex flex-col">
                    <span className="text-xs uppercase tracking-wide text-slate-400">
                      {format(parseISO(workout.date), "MMM d, yyyy")}
                    </span>
                    <span className="text-base font-semibold text-slate-900 dark:text-white">
                      {workout.type} · {workout.duration} min ·{" "}
                      {workout.intensity} intensity
                    </span>
                    {workout.notes ? (
                      <span className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {workout.notes}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {workout.calories} kcal
                    </span>
                    <button
                      onClick={() => removeWorkout(workout.id)}
                      className="inline-flex items-center justify-center rounded-full border border-transparent bg-white p-2 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500 dark:bg-slate-900 dark:hover:border-rose-800 dark:hover:bg-rose-950/60"
                      aria-label="Delete workout"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard
            title="Macro journal"
            description="Stay consistent with nutrition targets."
            action={
              <div className="rounded-full bg-slate-900 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-white dark:bg-white dark:text-slate-900">
                Avg {macroAverages.protein}g protein
              </div>
            }
          >
            <form onSubmit={handleNutritionSubmit} className="grid gap-4 rounded-2xl bg-white/80 p-4 shadow-sm dark:bg-slate-950/60">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                  Date
                  <input
                    type="date"
                    name="date"
                    value={nutritionForm.date}
                    onChange={(event) =>
                      setNutritionForm((prev) => ({
                        ...prev,
                        date: event.target.value,
                      }))
                    }
                    className="rounded-2xl border border-slate-200 px-4 py-2.5 text-base text-slate-700 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    required
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                  Calories
                  <input
                    type="number"
                    name="calories"
                    min={500}
                    value={nutritionForm.calories}
                    onChange={handleNutritionChange}
                    className="rounded-2xl border border-slate-200 px-4 py-2.5 text-base text-slate-700 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    required
                  />
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <MacroInput
                  label="Protein"
                  name="protein"
                  value={nutritionForm.protein}
                  onChange={handleNutritionChange}
                />
                <MacroInput
                  label="Carbs"
                  name="carbs"
                  value={nutritionForm.carbs}
                  onChange={handleNutritionChange}
                />
                <MacroInput
                  label="Fats"
                  name="fats"
                  value={nutritionForm.fats}
                  onChange={handleNutritionChange}
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
              >
                Save macros
              </button>
            </form>

            <ul className="space-y-3">
              {recentNutrition.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-2xl border border-slate-100 px-4 py-3 text-sm text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wide text-slate-400">
                      {format(parseISO(entry.date), "EEE, MMM d")}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {entry.calories} kcal
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-3 text-xs text-slate-400">
                    <MacroBadge label="Protein" value={`${entry.protein}g`} />
                    <MacroBadge label="Carbs" value={`${entry.carbs}g`} />
                    <MacroBadge label="Fats" value={`${entry.fats}g`} />
                  </div>
                </li>
              ))}
            </ul>
          </SectionCard>
        </section>

        <SectionCard
          title="Body metrics"
          description="Keep tabs on weight, composition, and recovery markers."
        >
          <form
            onSubmit={handleMetricsSubmit}
            className="grid gap-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950/60"
          >
            <div className="grid gap-3 sm:grid-cols-4">
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                Date
                <input
                  type="date"
                  name="date"
                  value={metricsForm.date}
                  onChange={handleMetricsChange}
                  className="rounded-2xl border border-slate-200 px-4 py-2.5 text-base text-slate-700 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  required
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                Weight (lbs)
                <input
                  type="number"
                  name="weight"
                  min={50}
                  value={metricsForm.weight}
                  onChange={handleMetricsChange}
                  className="rounded-2xl border border-slate-200 px-4 py-2.5 text-base text-slate-700 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  required
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                Body fat %
                <input
                  type="number"
                  name="bodyFat"
                  min={1}
                  max={40}
                  step="0.1"
                  value={metricsForm.bodyFat}
                  onChange={handleMetricsChange}
                  className="rounded-2xl border border-slate-200 px-4 py-2.5 text-base text-slate-700 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  required
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                Resting HR
                <input
                  type="number"
                  name="restingHeartRate"
                  min={30}
                  max={140}
                  value={metricsForm.restingHeartRate}
                  onChange={handleMetricsChange}
                  className="rounded-2xl border border-slate-200 px-4 py-2.5 text-base text-slate-700 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  required
                />
              </label>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
              >
                Save metrics
              </button>
            </div>
          </form>

          <div className="grid gap-3 md:grid-cols-3">
            {state.metrics.slice(-6).map((metric) => (
              <div
                key={metric.id}
                className="rounded-2xl border border-slate-100 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300"
              >
                <p className="text-xs uppercase tracking-wide text-slate-400">
                  {format(parseISO(metric.date), "MMM d")}
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
                  {metric.weight} lbs
                </p>
                <div className="mt-2 flex gap-3 text-xs text-slate-400">
                  <span>Body fat {metric.bodyFat}%</span>
                  <span>RHR {metric.restingHeartRate} bpm</span>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </main>
    </div>
  );
}

function MacroInput({
  label,
  name,
  value,
  onChange,
}: {
  label: string;
  name: keyof Pick<NutritionEntry, "protein" | "carbs" | "fats">;
  value: number;
  onChange: (event: InputChange) => void;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
      {label}
      <input
        type="number"
        name={name}
        min={0}
        value={value}
        onChange={onChange}
        className="rounded-2xl border border-slate-200 px-4 py-2.5 text-base text-slate-700 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        required
      />
    </label>
  );
}

function MacroBadge({ label, value }: { label: string; value: string }) {
  return (
    <span className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-300">
      {label} · {value}
    </span>
  );
}

function MetricInput({
  icon: Icon,
  label,
  name,
  value,
  onChange,
  suffix,
  step,
}: {
  icon: LucideIcon;
  label: string;
  name: keyof DailyReadiness;
  value: number;
  onChange: (event: InputChange) => void;
  suffix: string;
  step?: string;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
      {label}
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-200 dark:border-slate-700 dark:bg-slate-950">
        <Icon className="h-4 w-4 text-slate-400" />
        <input
          type="number"
          name={name}
          value={value}
          onChange={onChange}
          step={step}
          className="w-full bg-transparent text-base text-slate-700 focus:outline-none dark:text-slate-100"
          required
        />
        <span className="text-xs uppercase tracking-wide text-slate-400">
          {suffix}
        </span>
      </div>
    </label>
  );
}

function InsightBadge({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-4 py-2 text-sm font-medium text-slate-600 backdrop-blur dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
      <Icon className="h-4 w-4 text-emerald-500" />
      <span className="uppercase tracking-wide">{label}</span>
      <span className="font-semibold text-slate-900 dark:text-white">
        {value}
      </span>
    </div>
  );
}
