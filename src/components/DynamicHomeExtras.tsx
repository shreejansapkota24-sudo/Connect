"use client";

import dynamic from "next/dynamic";

const BoxSkeleton = () => (
  <div className="h-72 w-full animate-pulse rounded-4xl border border-stone-200 bg-stone-100 dark:border-slate-800 dark:bg-slate-900" aria-hidden="true" />
);

export const LazyExplainerVideo = dynamic(() => import("./ExplainerVideo").then((m) => m.ExplainerVideo), {
  loading: () => <div className="mx-auto aspect-video max-w-5xl animate-pulse rounded-4xl bg-stone-200 dark:bg-slate-800" aria-hidden="true" />,
});

export const LazyNepalMap = dynamic(() => import("./NepalMap").then((m) => m.NepalMap), {
  loading: BoxSkeleton,
});

export const LazyTripQuiz = dynamic(() => import("./TripQuiz").then((m) => m.TripQuiz), {
  loading: BoxSkeleton,
});

export const LazyTripCostEstimator = dynamic(() => import("./TripCostEstimator").then((m) => m.TripCostEstimator), {
  loading: BoxSkeleton,
});
