"use client";

import { useState, useRef, useEffect } from "react";
import { Footprints, ChevronDown, LogOut } from "lucide-react";
import Link from "next/link";

export default function TopNav({
  profileName,
  profileInitial,
}: {
  profileName: string;
  profileInitial: string;
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if(dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleScroll = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/40 mb-10 shadow-sm">
      <header className="flex flex-col md:flex-row justify-between items-center max-w-5xl mx-auto py-4 px-6 md:py-6">
        <div className="flex items-center gap-2 mb-4 md:mb-0">
          <Footprints className="w-8 h-8 text-teal-500" />
          <h1 className="text-2xl font-bold tracking-tight">Tiny Steps</h1>
        </div>

        <nav className="flex items-center gap-8 mb-4 md:mb-0 text-sm font-semibold text-primary-400">
          <Link 
            href="/"
            className="hover:text-teal-600 focus:text-teal-600 pb-1 transition-colors outline-none"
          >
            Timeline
          </Link>
          <Link 
            href="/milestones"
            className="hover:text-teal-600 focus:text-teal-600 pb-1 transition-colors outline-none"
          >
            All Milestones
          </Link>
        </nav>

        <div className="flex items-center gap-4 relative" ref={dropdownRef}>
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-foreground">{profileName}</p>
            <p className="text-xs text-primary-400">Baby&apos;s Journey</p>
          </div>
          
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-1 h-10 pl-1 pr-2 rounded-full bg-primary-50 border border-primary-100 text-primary-600 hover:bg-primary-100 transition-colors outline-none focus:ring-2 focus:ring-teal-500"
            aria-label="User menu"
            aria-expanded={dropdownOpen}
          >
            <span className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-bold text-sm">
              {profileInitial}
            </span>
            <ChevronDown className="w-4 h-4 text-primary-400" />
          </button>

          {/* Dropdown Menu */}
          {dropdownOpen && (
            <div className="absolute right-0 top-12 mt-2 w-48 bg-white rounded-xl shadow-lg border border-border py-2 origin-top-right animate-in fade-in slide-in-from-top-2">
              <div className="px-4 py-2 border-b border-border mb-2 sm:hidden">
                <p className="text-sm font-bold text-foreground truncate">{profileName}</p>
              </div>
              <form action="/auth/signout" method="post">
                <button 
                  type="submit"
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </form>
            </div>
          )}
        </div>
      </header>
    </div>
  );
}
