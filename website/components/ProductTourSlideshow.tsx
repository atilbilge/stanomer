"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

interface TourSlide {
  id: string;
  step: string;
  image: string;
  tabKey: string;
  tagKey: string;
  titleKey: string;
}

const TOUR_SLIDES: TourSlide[] = [
  {
    id: "listings",
    step: "01",
    image: "/tour/01-listings.webp",
    tabKey: "tour_s1_tab",
    tagKey: "tour_s1_tag",
    titleKey: "tour_s1_title",
  },
  {
    id: "payments",
    step: "02",
    image: "/tour/02-payments.webp",
    tabKey: "tour_s2_tab",
    tagKey: "tour_s2_tag",
    titleKey: "tour_s2_title",
  },
  {
    id: "ecosystem",
    step: "03",
    image: "/tour/03-ecosystem.webp",
    tabKey: "tour_s3_tab",
    tagKey: "tour_s3_tag",
    titleKey: "tour_s3_title",
  },
  {
    id: "compliance",
    step: "04",
    image: "/tour/04-compliance.webp",
    tabKey: "tour_s4_tab",
    tagKey: "tour_s4_tag",
    titleKey: "tour_s4_title",
  },
];

const SLIDE_DURATION_MS = 5000;

interface ProductTourSlideshowProps {
  tone?: "light" | "dark";
}

export function ProductTourSlideshow({ tone = "light" }: ProductTourSlideshowProps) {
  const { t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!isPlaying || isHovered) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % TOUR_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPlaying, isHovered]);

  const current = TOUR_SLIDES[activeIndex];
  const isDark = tone === "dark";

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + TOUR_SLIDES.length) % TOUR_SLIDES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % TOUR_SLIDES.length);
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`rounded-[14px] overflow-hidden border transition-colors ${
        isDark
          ? "bg-white/10 backdrop-blur-xs border-white/20 text-white"
          : "bg-white border-[#E5E3DF] shadow-sm text-[#1A1A1A]"
      }`}
    >
      {/* Compact Top Bar: Active Step Tag + Controls */}
      <div
        className={`px-4 py-2.5 border-b flex items-center justify-between gap-2 ${
          isDark
            ? "border-white/15 bg-white/5"
            : "border-[#E5E3DF] bg-[#F8F7F5]/70"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`font-mono text-xs font-bold px-1.5 py-0.5 rounded-[5px] shrink-0 ${
              isDark
                ? "bg-white/20 text-white"
                : "bg-[#1B5888] text-white"
            }`}
          >
            {current.step}
          </span>
          <span
            className={`text-xs font-bold truncate ${
              isDark ? "text-[#E5EEF6]" : "text-[#1B5888]"
            }`}
          >
            {t(current.tagKey)}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? t("tour_pause") : t("tour_play")}
            title={isPlaying ? t("tour_pause") : t("tour_play")}
            className={`w-9 h-9 rounded-[8px] border inline-flex items-center justify-center transition-colors active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5888] ${
              isDark
                ? "border-white/20 bg-white/10 hover:bg-white/20 text-white"
                : "border-[#E5E3DF] bg-white hover:bg-[#F1EFEA] hover:border-[#1B5888]/50 text-[#1B5888]"
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={handlePrev}
            aria-label={t("tour_prev_slide")}
            className={`w-9 h-9 rounded-[8px] border inline-flex items-center justify-center transition-colors active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5888] ${
              isDark
                ? "border-white/20 bg-white/10 hover:bg-white/20 text-white"
                : "border-[#E5E3DF] bg-white hover:bg-[#F1EFEA] hover:border-[#1B5888]/50 text-[#1A1A1A] hover:text-[#1B5888]"
            }`}
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label={t("tour_next_slide")}
            className={`w-9 h-9 rounded-[8px] border inline-flex items-center justify-center transition-colors active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5888] ${
              isDark
                ? "border-white/20 bg-white/10 hover:bg-white/20 text-white"
                : "border-[#E5E3DF] bg-white hover:bg-[#F1EFEA] hover:border-[#1B5888]/50 text-[#1A1A1A] hover:text-[#1B5888]"
            }`}
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Compact 16:9 Visual Stage */}
      <div className={isDark ? "p-2 bg-white/10" : "p-2 bg-[#F1EFEA]"}>
        <div
          className={`relative aspect-[16/9] w-full rounded-[8px] overflow-hidden border ${
            isDark
              ? "border-white/25 bg-[#F8F7F5]"
              : "border-[#E5E3DF] bg-[#F8F7F5]"
          }`}
        >
          {TOUR_SLIDES.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <img
                key={slide.id}
                src={slide.image}
                alt={t(slide.titleKey)}
                loading={idx === 0 ? "eager" : "lazy"}
                fetchPriority={idx === 0 ? "high" : "low"}
                decoding={idx === 0 ? "sync" : "async"}
                className={`absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-300 ease-out ${
                  isActive
                    ? "opacity-100"
                    : "opacity-0 pointer-events-none"
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Compact Caption */}
      <div
        className={`px-4 py-3 border-t ${
          isDark ? "border-white/15 bg-white/5" : "border-[#E5E3DF] bg-white"
        }`}
      >
        <p
          className={`text-xs font-medium leading-relaxed line-clamp-2 min-h-[2.4rem] ${
            isDark ? "text-[#E5EEF6]" : "text-[#4A4A4A]"
          }`}
        >
          {t(current.titleKey)}
        </p>
      </div>

      {/* 4 Compact Step Selector Tabs */}
      <div
        role="tablist"
        className={`grid grid-cols-4 border-t ${
          isDark ? "border-white/15 bg-white/5" : "border-[#E5E3DF] bg-[#F1EFEA]/70"
        }`}
      >
        {TOUR_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveIndex(idx)}
              className={`relative min-h-[44px] py-2.5 px-2 text-center text-xs font-semibold transition-colors cursor-pointer truncate border-r last:border-r-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1B5888] ${
                isDark
                  ? isActive
                    ? "border-white/15 bg-white/15 text-white"
                    : "border-white/15 text-[#C8DDF0]/80 hover:text-white hover:bg-white/10"
                  : isActive
                    ? "border-[#E5E3DF] bg-white text-[#1B5888]"
                    : "border-[#E5E3DF] text-[#575551] hover:text-[#1A1A1A] hover:bg-white/70"
              }`}
            >
              {t(slide.tabKey)}
              {isActive && (
                <span
                  key={`${slide.id}-${activeIndex}`}
                  aria-hidden="true"
                  style={{
                    animationPlayState: isPlaying && !isHovered ? "running" : "paused",
                  }}
                  className={`st-tour-progress absolute left-0 right-0 top-0 h-[2px] ${
                    isDark ? "bg-white" : "bg-[#1B5888]"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
