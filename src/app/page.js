"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";

export default function Home() {
  const [isActive, setIsActive] = useState(false);
  const [activeTrigger, setActiveTrigger] = useState(null); // "click", "scroll", "keyboard"
  const [typedBuffer, setTypedBuffer] = useState("");
  const audioRef = useRef(null);
  const scrollTimeoutRef = useRef(null);
  const triggerSourceRef = useRef(null);

  // Trigger activation helper
  const activate = (source) => {
    if (!isActive) {
      setIsActive(true);
      setActiveTrigger(source);
      triggerSourceRef.current = source;
      if (audioRef.current) {
        audioRef.current.play().catch((err) => {
          console.warn("Audio playback failed or was blocked by browser autoplay policy:", err);
        });
      }
    }
  };

  // Trigger deactivation helper
  const deactivate = (source) => {
    // Only deactivate if the deactivation event matches the trigger source
    if (triggerSourceRef.current === source) {
      setIsActive(false);
      setActiveTrigger(null);
      triggerSourceRef.current = null;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    }
  };

  // Click & hold handlers
  const handleMouseDown = (e) => {
    if (e.button === 0) { // Left click
      activate("click");
    }
  };

  const handleMouseUp = () => {
    deactivate("click");
  };

  // Touch handlers for mobile
  const handleTouchStart = () => {
    activate("click");
  };

  const handleTouchEnd = () => {
    deactivate("click");
  };

  // Scroll detection (wheel & touchmove)
  useEffect(() => {
    const handleScrollEvent = () => {
      // Trigger scan via scroll
      activate("scroll");

      // Reset the timeout to turn off
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      scrollTimeoutRef.current = setTimeout(() => {
        deactivate("scroll");
      }, 500); // Stop 500ms after scrolling stops
    };

    window.addEventListener("wheel", handleScrollEvent);
    window.addEventListener("touchmove", handleScrollEvent);

    return () => {
      window.removeEventListener("wheel", handleScrollEvent);
      window.removeEventListener("touchmove", handleScrollEvent);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [isActive]);

  // Keyboard typing detection ("lkhedma")
  useEffect(() => {
    const handleKeyDown = (e) => {
      const char = e.key.toLowerCase();
      // Only process single characters/letters
      if (char.length === 1) {
        setTypedBuffer((prev) => {
          const newBuffer = (prev + char).slice(-10); // Keep last 10 characters
          if (newBuffer.endsWith("lkhedma")) {
            activate("keyboard");
          }
          return newBuffer;
        });
      }
    };

    const handleKeyUp = (e) => {
      // Deactivate when they release the keyboard trigger
      deactivate("keyboard");
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [isActive]);

  // Focus reset for typing helper
  const handleInputChange = (e) => {
    const val = e.target.value.toLowerCase();
    if (val.includes("lkhedma")) {
      activate("keyboard");
    } else {
      deactivate("keyboard");
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f2ef] font-sans text-gray-900 select-none pb-12">
      {/* Audio element */}
      <audio ref={audioRef} src="/kb.mp3" loop preload="auto" />

      {/* LinkedIn-style Navigation Header */}
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white shadow-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2">
          {/* Left: Logo & Search */}
          <div className="flex flex-1 items-center gap-2 md:gap-4">
            {/* LinkedIn-style logo */}
            <div className="flex items-center gap-1.5 font-bold text-blue-600 text-xl tracking-tight">
              <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-blue-600 text-white text-2xl font-black">
                in
              </span>
              <span className="hidden sm:inline text-gray-800 text-lg font-semibold">CareerHub</span>
            </div>

            {/* Search Bar */}
            <div className="relative max-w-xs flex-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-500">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Search jobs, skills, companies..."
                className="w-full rounded-md bg-[#edf3f8] py-1.5 pl-9 pr-3 text-sm placeholder-gray-500 border border-transparent focus:bg-white focus:border-blue-600 focus:outline-hidden transition-all duration-200"
              />
            </div>
          </div>

          {/* Right: Nav items */}
          <nav className="flex items-center gap-5 md:gap-7">
            <button className="flex flex-col items-center text-gray-500 hover:text-gray-800 transition-colors">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
              </svg>
              <span className="hidden md:inline text-xs mt-1">Home</span>
            </button>
            <button className="flex flex-col items-center text-gray-500 hover:text-gray-800 transition-colors">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
              </svg>
              <span className="hidden md:inline text-xs mt-1">Network</span>
            </button>
            <button className="flex flex-col items-center text-blue-600 border-b-2 border-blue-600 pb-0.5">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z" />
              </svg>
              <span className="hidden md:inline text-xs mt-1">Jobs</span>
            </button>
            <button className="flex flex-col items-center text-gray-500 hover:text-gray-800 transition-colors">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z" />
              </svg>
              <span className="hidden md:inline text-xs mt-1">Messaging</span>
            </button>
            <button className="flex flex-col items-center text-gray-500 hover:text-gray-800 transition-colors">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
              </svg>
              <span className="hidden md:inline text-xs mt-1">Notifications</span>
            </button>
            <div className="border-l border-gray-200 pl-4 flex items-center gap-1.5">
              <div className="h-8 w-8 rounded-full bg-blue-200 border border-blue-400 flex items-center justify-center font-bold text-blue-700 text-sm">
                JD
              </div>
              <span className="hidden lg:inline text-xs text-gray-600">Me ▾</span>
            </div>
          </nav>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto mt-6 grid max-w-6xl grid-cols-1 gap-6 px-4 md:grid-cols-4">
        {/* Left Sidebar */}
        <aside className="md:col-span-1 space-y-4">
          {/* User Profile Card */}
          <div className="rounded-xl border border-gray-200 bg-white overflow-hidden text-center shadow-xs">
            <div className="h-14 bg-gradient-to-r from-blue-700 to-indigo-800"></div>
            <div className="-mt-7 flex justify-center">
              <div className="h-16 w-16 rounded-full border-2 border-white bg-blue-100 flex items-center justify-center font-bold text-blue-700 text-xl shadow-sm">
                JD
              </div>
            </div>
            <div className="px-4 py-3 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800 text-base">John Doe</h2>
              <p className="text-xs text-gray-500 mt-1">Aspiring Software Engineer & Tech Visionary</p>
            </div>
            <div className="p-3 text-left space-y-2 text-xs text-gray-600">
              <div className="flex justify-between hover:bg-gray-50 p-1 rounded-sm cursor-pointer">
                <span>Profile viewers</span>
                <span className="font-semibold text-blue-600">142</span>
              </div>
              <div className="flex justify-between hover:bg-gray-50 p-1 rounded-sm cursor-pointer">
                <span>Post impressions</span>
                <span className="font-semibold text-blue-600">1,208</span>
              </div>
            </div>
            <div className="bg-gray-50 p-3 text-left border-t border-gray-100 text-xs font-semibold text-blue-600 hover:bg-gray-100 cursor-pointer transition-colors">
              🏷️ Access exclusive job tools
            </div>
          </div>

          {/* Preferences Card */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs">
            <h3 className="font-semibold text-gray-700 text-xs tracking-wider uppercase mb-3">Job Preferences</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full font-semibold">Open to Work</span>
                <span className="text-gray-400">Remote & Hybrid</span>
              </div>
              <div className="text-xs text-gray-600">
                <p className="font-medium text-gray-800">Desired roles:</p>
                <p className="mt-1">Full-stack Developer, Backend Engineer, QA Specialist</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Center Content: Core Job Matcher Portal */}
        <section className="md:col-span-2 space-y-5">
          {/* Header Card */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-blue-600"></div>
            <h1 className="text-xl font-bold text-gray-900 md:text-2xl">
              CareerHub AI Job Search™
            </h1>
            <p className="mt-2 text-sm text-gray-600 leading-relaxed">
              Skip traditional interviews. Our advanced biometric, behavioral, and input-based job matching tool runs a direct server-level match query based on your real-time kinetic interaction.
            </p>
          </div>

          {/* Core Interactive Matcher */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-6 shadow-xs border-dashed text-center">
            <h2 className="text-base font-semibold text-blue-800 flex items-center justify-center gap-1.5">
              <span>⚡</span> Job Finder Activation Portal
            </h2>
            <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">
              Follow any of the methods below to activate the real-time AI database scan.
            </p>

            {/* Methods Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
              {/* Method 1: Scroll */}
              <div className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col items-center justify-between shadow-xs">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-full">
                  <svg className="h-6 w-6 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                </div>
                <div className="mt-3">
                  <h3 className="font-semibold text-xs text-gray-800">1. Scroll Screen</h3>
                  <p className="text-[10px] text-gray-500 mt-1">
                    Scroll up or down rapidly on this page to trigger scan.
                  </p>
                </div>
                <div className="mt-3 text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                  Continuous
                </div>
              </div>

              {/* Method 2: Click */}
              <div className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col items-center justify-between shadow-xs">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-full">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                  </svg>
                </div>
                <div className="mt-3">
                  <h3 className="font-semibold text-xs text-gray-800">2. Press & Hold</h3>
                  <p className="text-[10px] text-gray-500 mt-1">
                    Click/Tap and hold down the button below.
                  </p>
                </div>
                <button
                  onMouseDown={handleMouseDown}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                  className="mt-3 w-full py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded text-[11px] font-medium transition-colors cursor-pointer select-none active:scale-95 duration-100"
                >
                  PRESS & HOLD
                </button>
              </div>

              {/* Method 3: Type lkhedma */}
              <div className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col items-center justify-between shadow-xs">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-full">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="mt-3 w-full">
                  <h3 className="font-semibold text-xs text-gray-800">3. Magic Word</h3>
                  <p className="text-[10px] text-gray-500 mt-1 mb-2">
                    Type <b>lkhedma</b> anywhere or directly inside this field.
                  </p>
                  <input
                    type="text"
                    onChange={handleInputChange}
                    placeholder="Type lkhedma..."
                    className="w-full border border-gray-300 rounded px-2 py-1 text-[11px] focus:outline-hidden focus:border-amber-500 text-center"
                  />
                </div>
              </div>
            </div>

            {/* Current State / Feedback Console */}
            <div className="mt-6 border-t border-blue-100 pt-4 flex flex-col items-center justify-center">
              <span className="text-[11px] uppercase tracking-wider text-gray-400 font-bold">System Status</span>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                </span>
                <span className="text-xs font-semibold text-gray-600">
                  Ready. Awaiting interaction...
                </span>
              </div>
            </div>
          </div>

          {/* Fake Feed / Job Recommendations */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs space-y-4">
            <h3 className="font-semibold text-gray-800 text-sm">Recommended Job Openings for You</h3>
            
            <div className="border-b border-gray-100 pb-3 flex justify-between items-start gap-4">
              <div>
                <h4 className="font-semibold text-sm text-blue-600 hover:underline cursor-pointer">
                  Senior Frontend Developer (React/Next.js)
                </h4>
                <p className="text-xs text-gray-700 font-medium">GlobalTech Solutions • Paris, France (Hybrid)</p>
                <p className="text-[11px] text-gray-400 mt-0.5">Actively recruiting • 3 days ago</p>
              </div>
              <button className="border border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold px-3 py-1 rounded-full text-xs transition-colors">
                Apply
              </button>
            </div>

            <div className="border-b border-gray-100 pb-3 flex justify-between items-start gap-4">
              <div>
                <h4 className="font-semibold text-sm text-blue-600 hover:underline cursor-pointer">
                  Full Stack Engineer (Node.js & React)
                </h4>
                <p className="text-xs text-gray-700 font-medium">InnoWave Inc. • Remote</p>
                <p className="text-[11px] text-gray-400 mt-0.5">Recruiting via CareerHub AI • 1 week ago</p>
              </div>
              <button className="border border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold px-3 py-1 rounded-full text-xs transition-colors">
                Apply
              </button>
            </div>
            
            <div className="text-center">
              <button className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer">
                View all recommended jobs
              </button>
            </div>
          </div>
        </section>

        {/* Right Sidebar */}
        <aside className="md:col-span-1 space-y-4">
          {/* Trending Jobs / Hub News */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs">
            <h3 className="font-semibold text-gray-800 text-sm mb-3">Hub News & Trends</h3>
            <ul className="space-y-3 text-xs">
              <li className="hover:bg-gray-50 p-1 rounded-sm cursor-pointer">
                <p className="font-semibold text-gray-700">Remote hiring surges by 24%</p>
                <p className="text-[10px] text-gray-400 mt-0.5">2d ago • 14,234 readers</p>
              </li>
              <li className="hover:bg-gray-50 p-1 rounded-sm cursor-pointer">
                <p className="font-semibold text-gray-700">AI job matcher goes live globally</p>
                <p className="text-[10px] text-gray-400 mt-0.5">1d ago • 8,912 readers</p>
              </li>
              <li className="hover:bg-gray-50 p-1 rounded-sm cursor-pointer">
                <p className="font-semibold text-gray-700">Top skills in demand for 2026</p>
                <p className="text-[10px] text-gray-400 mt-0.5">4d ago • 22,042 readers</p>
              </li>
            </ul>
          </div>

          {/* Footer Info */}
          <div className="px-2 text-[10px] text-gray-400 text-center leading-relaxed">
            <p>About • Accessibility • Help Center</p>
            <p className="mt-1">Privacy & Terms • Ad Choices</p>
            <p className="mt-2">CareerHub Corporation © 2026</p>
          </div>
        </aside>
      </main>

      {/* JOKE EFFECT OVERLAY */}
      {isActive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md transition-all duration-300">
          <div className="text-center p-6 max-w-lg animate-pulse flex flex-col items-center">
            {/* Display active trigger indicator for fun */}
            <div className="mb-4 inline-flex items-center gap-1.5 bg-red-600 text-white font-bold text-xs uppercase px-3 py-1 rounded-full animate-bounce">
              <span>⚠️</span> Matcher Active: {activeTrigger === "click" ? "Mouse/Touch Hold" : activeTrigger === "scroll" ? "Kinetic Scroll Detection" : "Bypass Keyword Active"}
            </div>
            
            {/* Centered Image */}
            <div className="relative border-4 border-red-500 shadow-2xl rounded-lg overflow-hidden max-h-[70vh] aspect-auto">
              <img
                src="/kb.jpg"
                alt="KB"
                className="w-full max-w-md h-auto object-contain mx-auto"
              />
            </div>

            <p className="mt-6 text-white text-lg font-black tracking-wide uppercase animate-ping">
              MATCH FOUND! LOADING PROFILE...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
