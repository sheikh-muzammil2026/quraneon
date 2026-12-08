"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  BookOpen,
  Clock,
  ChevronRight,
  Award,
  Globe,
  Video,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function HeroSection() {
  const { t } = useLanguage();
  const canvasRef = useRef(null);

  // 3D Hyperspace Warp-Speed Tunnel & Digital Particle Field (Like Video 0:00 - 0:09)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationFrameId;

    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", handleResize);

    // Create 3D Star/Data-Streak Particles
    const numStreaks = 110;
    const streaks = Array.from({ length: numStreaks }, () => ({
      x: (Math.random() - 0.5) * width * 1.8,
      y: (Math.random() - 0.5) * height * 1.8,
      z: Math.random() * 1000 + 100,
      prevZ: 1000,
      isBright: Math.random() > 0.65,
    }));

    const render = () => {
      const isDark = document.documentElement.classList.contains("dark");
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.72; // Focal vanishing point behind the 3D portal stage
      const cy = height * 0.5;

      // Subtle 3D Perspective Circuit Grid Floor
      ctx.save();
      ctx.strokeStyle = isDark
        ? "rgba(33, 150, 243, 0.14)"
        : "rgba(144, 202, 249, 0.22)";
      ctx.lineWidth = 1;

      const horizonY = height * 0.68;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + i * 35, horizonY);
        ctx.lineTo(cx + i * 190, height);
        ctx.stroke();
      }
      for (let j = 1; j <= 5; j++) {
        const y = horizonY + Math.pow(j / 5, 1.7) * (height - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      // Render 3D Warp-Speed Light Streaks (Exact Video Intro & Finale Feel)
      for (let i = 0; i < streaks.length; i++) {
        const s = streaks[i];
        s.prevZ = s.z;
        s.z -= 7.5; // Warp speed velocity

        if (s.z <= 10) {
          s.x = (Math.random() - 0.5) * width * 1.8;
          s.y = (Math.random() - 0.5) * height * 1.8;
          s.z = 1000;
          s.prevZ = 1000;
        }

        const sx = cx + (s.x / s.z) * 380;
        const sy = cy + (s.y / s.z) * 380;
        const px = cx + (s.x / s.prevZ) * 380;
        const py = cy + (s.y / s.prevZ) * 380;

        const alpha = Math.min(1, (1000 - s.z) / 700);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.strokeStyle = s.isBright
          ? `rgba(144, 202, 249, ${alpha * 0.85})`
          : `rgba(33, 150, 243, ${alpha * 0.65})`;
        ctx.lineWidth = s.isBright ? 2.2 : 1.3;
        ctx.stroke();

        // Glowing tip dot
        ctx.beginPath();
        ctx.arc(sx, sy, s.isBright ? 1.8 : 1.1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(227, 242, 253, ${alpha})`;
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#062254] via-[#0D47A1] to-[#1565C0] dark:from-[#030B1C] dark:via-[#071838] dark:to-[#0B2759] text-white transition-colors duration-500">
      {/* 3D Perspective & Orbital Keyframes */}
      <style jsx>{`
        .perspective-stage {
          perspective: 1300px;
        }
        .preserve-3d {
          transform-style: preserve-3d;
        }
        @keyframes holoPortalFloat {
          0%, 100% {
            transform: rotateY(-14deg) rotateX(6deg) translateY(0px);
          }
          50% {
            transform: rotateY(-8deg) rotateX(3deg) translateY(-14px);
          }
        }
        @keyframes sideScreenLeft {
          0%, 100% {
            transform: rotateY(22deg) rotateX(4deg) translateZ(30px) translateY(0px);
          }
          50% {
            transform: rotateY(16deg) rotateX(7deg) translateZ(45px) translateY(-10px);
          }
        }
        @keyframes sideScreenRight {
          0%, 100% {
            transform: rotateY(-24deg) rotateX(5deg) translateZ(35px) translateY(0px);
          }
          50% {
            transform: rotateY(-18deg) rotateX(2deg) translateZ(50px) translateY(10px);
          }
        }
        @keyframes saturnRingSpin {
          0% {
            transform: rotateX(74deg) rotateY(-14deg) rotateZ(0deg);
          }
          100% {
            transform: rotateX(74deg) rotateY(-14deg) rotateZ(360deg);
          }
        }
        @keyframes saturnRingCounter {
          0% {
            transform: rotateX(74deg) rotateY(14deg) rotateZ(360deg);
          }
          100% {
            transform: rotateX(74deg) rotateY(14deg) rotateZ(0deg);
          }
        }
        @keyframes beamPulse {
          0%, 100% {
            opacity: 0.45;
            transform: scaleY(0.96);
          }
          50% {
            opacity: 0.85;
            transform: scaleY(1.04);
          }
        }
        @keyframes holoScanLine {
          0% {
            top: -15%;
            opacity: 0;
          }
          20% {
            opacity: 0.9;
          }
          80% {
            opacity: 0.9;
          }
          100% {
            top: 110%;
            opacity: 0;
          }
        }
        @keyframes shimmerSweep {
          0% {
            transform: translateX(-150%) skewX(-20deg);
          }
          55%, 100% {
            transform: translateX(260%) skewX(-20deg);
          }
        }
        @keyframes badgeBob {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-9px);
          }
        }

        .anim-holo-main {
          animation: holoPortalFloat 6.5s ease-in-out infinite;
        }
        .anim-side-left {
          animation: sideScreenLeft 5.8s ease-in-out infinite;
        }
        .anim-side-right {
          animation: sideScreenRight 6.2s ease-in-out 0.6s infinite;
        }
        .anim-saturn-cw {
          animation: saturnRingSpin 14s linear infinite;
        }
        .anim-saturn-ccw {
          animation: saturnRingCounter 20s linear infinite;
        }
        .anim-beam {
          animation: beamPulse 4s ease-in-out infinite;
        }
        .anim-scan {
          animation: holoScanLine 4.2s linear infinite;
        }
        .anim-shimmer {
          animation: shimmerSweep 3.6s ease-in-out infinite;
        }
        .anim-bob-1 {
          animation: badgeBob 4.5s ease-in-out infinite;
        }
        .anim-bob-2 {
          animation: badgeBob 5.2s ease-in-out 1.2s infinite;
        }
      `}</style>

      {/* LIVE 3D WARP-SPEED TUNNEL & CIRCUIT CANVAS */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      />

      {/* Ambient Radial Core Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 end-[15%] -translate-y-1/2 h-[480px] w-[480px] rounded-full bg-[#2196F3]/35 dark:bg-[#2196F3]/25 blur-[120px]"
      />

      {/* Bottom Light-Mode / Dark-Mode Smooth Transition Edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#F4F8FD] dark:from-[#081226] to-transparent"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20 sm:pt-9 sm:pb-28">
        {/* TOP GLASS RIBBON */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/15">
          <div className="inline-flex items-center gap-2.5 rounded-full bg-white/10 backdrop-blur-md border border-[#90CAF9]/35 px-4 py-1.5 text-xs font-bold text-[#E3F2FD]">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#90CAF9] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#90CAF9]" />
            </span>
            <Globe className="w-3.5 h-3.5 text-[#90CAF9]" />
            <span>
              {t("brand.serviceArea")} • {t("brand.mode")}
            </span>
          </div>

          <p
            dir="rtl"
            className="font-arabic text-2xl sm:text-3xl text-[#90CAF9] tracking-wide drop-shadow-[0_0_16px_rgba(144,202,249,0.45)]"
          >
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
        </div>

        {/* MAIN 12-COLUMN SPLIT: LEFT CLEAN EDITORIAL + RIGHT 3D HOLOGRAPHIC STAGE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-6 items-center pt-8 lg:pt-12">
          {/* LEFT COLUMN (5 Cols): Minimal High-Impact Text & Shimmer CTA */}
          <div className="lg:col-span-5 text-center lg:text-start space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#2196F3]/30 backdrop-blur-md border border-[#90CAF9]/45 px-4 py-1.5 text-xs font-extrabold tracking-wider uppercase text-[#E3F2FD] shadow-[0_0_20px_rgba(33,150,243,0.3)]">
              <GraduationCap className="w-3.5 h-3.5 text-[#90CAF9]" />
              <span>{t("home.heroBadge")}</span>
            </div>

            <div className="space-y-2.5">
              <h1 className="text-4xl sm:text-5xl lg:text-[60px] font-black tracking-tight leading-[1.06] text-white drop-shadow-[0_6px_28px_rgba(4,17,43,0.5)]">
                {t("brand.short")}
              </h1>
              <p className="text-sm sm:text-base font-extrabold uppercase tracking-[0.18em] text-[#E3F2FD]/95">
                {t("brand.instituteSubtitle")}
              </p>
              <p className="text-xl sm:text-2xl font-extrabold text-[#90CAF9]">
                {t("brand.tagline")}
              </p>
            </div>

            <p className="text-sm sm:text-base text-[#E3F2FD]/90 max-w-md mx-auto lg:mx-0 leading-relaxed">
              {t("home.heroSubtitlePrefix")}{" "}
              <span className="font-extrabold text-white underline decoration-[#90CAF9] decoration-2 underline-offset-4">
                {t("home.heroSubtitleHighlight")}
              </span>{" "}
              {t("home.heroSubtitleSuffix")}
            </p>

            {/* Primary Shimmer Button + Secondary Glass Button */}
            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3.5">
              <Link
                href="/courses"
                className="group relative overflow-hidden inline-flex items-center gap-2.5 rounded-full bg-white dark:bg-[#2196F3] px-7 py-3.5 text-sm sm:text-base font-extrabold text-[#0D47A1] dark:text-white shadow-[0_14px_35px_-5px_rgba(0,0,0,0.4)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_-5px_rgba(144,202,249,0.5)]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-[#2196F3]/30 dark:via-white/40 to-transparent anim-shimmer"
                />
                <BookOpen className="w-5 h-5 text-[#2196F3] dark:text-white transition-transform duration-300 group-hover:scale-110" />
                <span>{t("home.exploreCourses")}</span>
                <ChevronRight className="w-4 h-4 rtl:rotate-180 transition-transform duration-300 group-hover:translate-x-1.5 rtl:group-hover:-translate-x-1.5" />
              </Link>

              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 backdrop-blur-md px-6 py-3.5 text-sm sm:text-base font-bold text-white transition-all duration-300 hover:bg-white/20 hover:border-white/70 hover:-translate-y-0.5"
              >
                <span>{t("home.knowUs")}</span>
              </Link>
            </div>
          </div>

          {/* RIGHT COLUMN (7 Cols): TRUE 3D PERSPECTIVE HOLOGRAPHIC PORTAL STAGE */}
          <div className="lg:col-span-7 perspective-stage flex items-center justify-center py-6">
            <div className="relative w-full max-w-[560px] h-[390px] sm:h-[440px] flex items-center justify-center preserve-3d">
              {/* 1. 3D SATURN-STYLE ORBITAL ENERGY RINGS (Like Video 0:06 - 0:09) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-[360px] sm:w-[490px] h-[360px] sm:h-[490px] rounded-full border-[3px] border-[#90CAF9]/70 shadow-[0_0_30px_rgba(144,202,249,0.6),inset_0_0_25px_rgba(33,150,243,0.5)] anim-saturn-cw"
              >
                {/* Glowing Comet Head on Orbital Ring */}
                <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-white shadow-[0_0_20px_6px_#90CAF9]" />
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-[310px] sm:w-[420px] h-[310px] sm:h-[420px] rounded-full border-2 border-dashed border-[#2196F3]/80 anim-saturn-ccw"
              />

              {/* 2. VERTICAL HOLOGRAPHIC LIGHT BEAM RISING FROM CIRCUIT CHIP (Like Video 0:02 - 0:04) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-10 w-[230px] sm:w-[290px] h-[270px] bg-gradient-to-t from-[#2196F3]/45 via-[#90CAF9]/15 to-transparent [clip-path:polygon(22%_100%,78%_100%,100%_0%,0%_0%)] blur-sm anim-beam"
              />

              {/* 3. GLOWING 3D MICROCHIP PEDESTAL AT BASE (Like Video 0:01 - 0:03) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2 w-44 sm:w-52 h-14 rounded-2xl bg-gradient-to-r from-[#072B66] via-[#2196F3] to-[#072B66] border-2 border-[#90CAF9] shadow-[0_0_40px_rgba(33,150,243,0.85)] flex items-center justify-center"
                style={{ transform: "rotateX(68deg)" }}
              >
                <div className="w-28 h-8 rounded-lg border border-white/60 bg-[#90CAF9]/30 animate-pulse" />
              </div>

              {/* 4. LEFT 3D FLOATING HOLOGRAPHIC PANEL (Live One-to-One System) */}
              <div className="anim-side-left hidden sm:flex flex-col justify-between absolute start-0 top-12 z-20 w-[175px] rounded-2xl bg-[#072B66]/85 dark:bg-[#081226]/90 backdrop-blur-xl border border-[#90CAF9]/60 p-4 shadow-[0_20px_50px_rgba(4,17,43,0.65)]">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-[#2196F3]/30 border border-[#90CAF9]/50 flex items-center justify-center text-[#90CAF9]">
                    <Video className="w-4 h-4" />
                  </div>
                  <span className="h-2 w-2 rounded-full bg-[#90CAF9] animate-ping" />
                </div>
                <p className="text-xs font-extrabold text-white leading-snug">
                  {t("home.liveSystemTitle")}
                </p>
                <div className="mt-2 pt-2 border-t border-white/15 flex items-center gap-1.5 text-[10px] font-bold text-[#90CAF9]">
                  <Clock className="w-3 h-3" />
                  <span>{t("home.classDurationLabel")}</span>
                </div>
              </div>

              {/* 5. CENTER MAIN 3D TILTED ACADEMY PORTAL SCREEN (Like Video 0:02 - 0:05) */}
              <div className="anim-holo-main relative z-30 w-[265px] sm:w-[320px] rounded-3xl bg-white/95 dark:bg-[#0F1F3D]/95 backdrop-blur-2xl border-2 border-[#90CAF9] dark:border-[#2196F3] p-5 shadow-[0_30px_80px_-10px_rgba(4,17,43,0.75)] overflow-hidden">
                {/* Holographic Laser Scan Line */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 h-12 bg-gradient-to-b from-transparent via-[#2196F3]/25 dark:via-[#90CAF9]/20 to-transparent anim-scan"
                />

                {/* Portal Header Bar */}
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#90CAF9]/40 dark:border-[#1E3A6D]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0D47A1] dark:bg-[#2196F3]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2196F3] dark:bg-[#64B5F6]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#90CAF9]" />
                  </div>
                  <span className="rounded-full bg-[#E3F2FD] dark:bg-[#162C54] px-2.5 py-0.5 text-[10px] font-extrabold text-[#0D47A1] dark:text-[#90CAF9]">
                    {t("brand.mode")}
                  </span>
                </div>

                {/* Portal Centerpiece Crest & Interactive Modules */}
                <div className="flex flex-col items-center text-center space-y-3">
                  {/* Glowing 3D Emblem */}
                  <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#2196F3] text-white flex items-center justify-center shadow-[0_10px_25px_rgba(33,150,243,0.5)]">
                    <BookOpen className="w-8 h-8 text-white" />
                    <span
                      aria-hidden="true"
                      className="absolute -inset-1.5 rounded-2xl border border-[#90CAF9]/70 animate-ping"
                      style={{ animationDuration: "3.2s" }}
                    />
                  </div>

                  <div>
                    <h2 className="text-base sm:text-lg font-black text-[#0D47A1] dark:text-white leading-tight">
                      {t("brand.short")}
                    </h2>
                    <p className="text-[11px] font-bold text-[#2196F3] dark:text-[#90CAF9] mt-0.5">
                      {t("home.supervisionBadge")}
                    </p>
                  </div>

                  {/* Mini 3D Module Grid Inside Screen (Like Video EduPortal UI) */}
                  <div className="w-full grid grid-cols-2 gap-2 pt-1">
                    <div className="rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] p-2.5 text-start border border-[#90CAF9]/50 dark:border-[#2196F3]/30">
                      <Video className="w-4 h-4 text-[#0D47A1] dark:text-[#64B5F6] mb-1" />
                      <p className="text-[10px] font-extrabold text-[#0D47A1] dark:text-white truncate">
                        {t("home.liveSystemTitle")}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#E3F2FD] dark:bg-[#162C54] p-2.5 text-start border border-[#90CAF9]/50 dark:border-[#2196F3]/30">
                      <ShieldCheck className="w-4 h-4 text-[#0D47A1] dark:text-[#64B5F6] mb-1" />
                      <p className="text-[10px] font-extrabold text-[#0D47A1] dark:text-white truncate">
                        {t("home.qrVerified")}
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/courses"
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#072B66] via-[#0D47A1] to-[#2196F3] py-2.5 px-4 text-xs font-extrabold text-white shadow-lg shadow-[#0D47A1]/30 hover:brightness-110 transition-all"
                  >
                    <span>{t("home.enrollNowCta")}</span>
                    <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </Link>
                </div>
              </div>

              {/* 6. RIGHT 3D FLOATING HOLOGRAPHIC PANEL (QR Certificate) */}
              <div className="anim-side-right hidden sm:flex flex-col justify-between absolute end-0 bottom-14 z-20 w-[180px] rounded-2xl bg-[#072B66]/85 dark:bg-[#081226]/90 backdrop-blur-xl border border-[#90CAF9]/60 p-4 shadow-[0_20px_50px_rgba(4,17,43,0.65)]">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0D47A1] to-[#2196F3] flex items-center justify-center text-white shadow-md">
                    <Award className="w-4 h-4" />
                  </div>
                  <span className="rounded-full bg-[#2196F3]/30 border border-[#90CAF9]/40 px-2 py-0.5 text-[9px] font-extrabold text-[#E3F2FD]">
                    {t("home.qrVerified")}
                  </span>
                </div>
                <p className="text-xs font-extrabold text-white leading-snug">
                  {t("home.certTitle")}
                </p>
                <p className="mt-1 text-[10px] font-semibold text-[#90CAF9] truncate">
                  {t("home.flexibleScheduleLabel")}
                </p>
              </div>

              {/* 7. FLOATING 3D ORBITING ICON BADGES (Top & Bottom) */}
              <div className="anim-bob-1 absolute -top-1 end-8 sm:end-14 z-30 flex items-center gap-2 rounded-2xl bg-white/95 dark:bg-[#0F1F3D]/95 backdrop-blur-md border border-[#90CAF9] px-3.5 py-2 shadow-xl">
                <GraduationCap className="w-4 h-4 text-[#0D47A1] dark:text-[#64B5F6]" />
                <span className="text-[11px] font-extrabold text-[#0D47A1] dark:text-white">
                  {t("home.bookAdmission")}
                </span>
              </div>

              <div className="anim-bob-2 sm:hidden absolute -bottom-3 start-4 z-30 flex items-center gap-2 rounded-2xl bg-white/95 dark:bg-[#0F1F3D]/95 backdrop-blur-md border border-[#90CAF9] px-3 py-2 shadow-xl">
                <Award className="w-4 h-4 text-[#2196F3]" />
                <span className="text-[11px] font-extrabold text-[#0D47A1] dark:text-white">
                  {t("home.certTitle")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}