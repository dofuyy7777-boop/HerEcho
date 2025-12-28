"use client";

import { useEffect } from "react";

export default function HomePage() {
  useEffect(() => {
    // Redirect to EchoCard page
    if (typeof window !== "undefined") {
      window.location.href = "/echocard";
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f5e6d3] via-[#f4d03f] to-[#fdeaa7] flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-[#5d4037] dark:text-[#2B2B2B] mb-4 font-bricolage">
          EchoCard 回声卡片
        </h1>
        <p className="text-lg text-[#8B6F47] dark:text-[#6B5B3B] font-inter">
          正在加载...
        </p>
      </div>
    </div>
  );
}
