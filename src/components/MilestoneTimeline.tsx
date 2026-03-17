"use client";

import { differenceInWeeks } from "date-fns";
import { Brain, Activity, Eye, Users, ArrowDownToDot } from "lucide-react";

type Category = "mental" | "physical" | "sensory" | "social";

interface Milestone {
  id: string;
  week_number: number;
  category: Category;
  title: string;
  description: string;
}

const CategoryIcon = ({
  type,
  className,
}: {
  type: Category;
  className?: string;
}) => {
  switch (type) {
    case "mental":
      return <Brain className={className || "w-5 h-5 text-blue-500"} />;
    case "physical":
      return <Activity className={className || "w-5 h-5 text-green-500"} />;
    case "sensory":
      return <Eye className={className || "w-5 h-5 text-pink-500"} />;
    case "social":
      return <Users className={className || "w-5 h-5 text-yellow-500"} />;
    default:
      return <Brain className={className || "w-5 h-5"} />;
  }
};

const CategoryColor = ({ type }: { type: Category }) => {
  switch (type) {
    case "mental":
      return "bg-cat-mental text-blue-900";
    case "physical":
      return "bg-cat-physical text-green-900";
    case "sensory":
      return "bg-cat-sensory text-pink-900";
    case "social":
      return "bg-cat-social text-yellow-900";
    default:
      return "bg-gray-100";
  }
};

export default function MilestoneTimeline({
  birthDate,
  milestones,
}: {
  birthDate: string;
  milestones: Milestone[];
}) {
  const birth = new Date(birthDate);
  const today = new Date();
  const actualWeek = Math.max(1, differenceInWeeks(today, birth));

  // Build the trail to show existing unlocked milestones, the current week, and a few weeks into the future
  const totalWeeksToShow = Math.max(actualWeek + 4, 12);
  const weeks = Array.from({ length: totalWeeksToShow }, (_, i) => i + 1);

  return (
    <div className="relative py-4 max-w-4xl mx-auto font-sans">
      {/* Sticky Jump Button */}
      <div className="sticky top-28 z-40 flex justify-end pr-4 w-full h-0 pointer-events-none -mt-4 mb-4">
        <button
          onClick={() => {
            document.getElementById(`week-${actualWeek}`)?.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });
          }}
          className="pointer-events-auto flex items-center gap-2 bg-teal-500 text-white px-5 py-2.5 rounded-full shadow-md hover:shadow-lg hover:bg-teal-600 hover:scale-[1.02] transition-all font-bold text-sm tracking-wide"
          title="Jump to Current Week"
        >
          <ArrowDownToDot className="w-4 h-4" />
          Jump to Current Week
        </button>
      </div>

      {/* The main trail line */}
      <div className="absolute left-[50%] top-0 bottom-0 w-3 bg-gradient-to-b from-teal-300 via-teal-100 to-transparent -translate-x-1/2 rounded-full" />

      <div className="space-y-4 relative">
        {/* START marker */}
        <div className="flex justify-center mb-10 relative z-10">
          <span className="bg-white text-xs font-bold px-5 py-1.5 rounded-full border-2 border-teal-200 text-teal-700 tracking-widest shadow-sm">
            START
          </span>
        </div>

        {weeks.map((week, idx) => {
          const isLeft = idx % 2 === 0;
          const isCurrent = week === actualWeek;
          const milestone = milestones.find((m) => m.week_number === week);
          const isPast = week < actualWeek;

          // Standard empty dot for weeks without milestones (and not current)
          if (!milestone && !isCurrent) {
            return (
              <div key={week} id={`week-${week}`} className="flex justify-center items-center h-16 group">
                <div
                  className={`w-5 h-5 rounded-full border-4 border-white z-10 shadow-sm transition-transform group-hover:scale-125 ${
                    isPast ? "bg-teal-300" : "bg-primary-200"
                  }`}
                />
                <div
                  className={`absolute w-1/2 ${
                    isLeft
                      ? "right-[50%] pr-8 text-right"
                      : "left-[50%] pl-8 text-left"
                  }`}
                >
                  <span className="text-[10px] text-primary-400 font-bold uppercase tracking-widest bg-white/60 px-2 py-0.5 rounded backdrop-blur-sm">
                    Week {week}
                  </span>
                </div>
              </div>
            );
          }

          // Special UI for the Current week (if it has no milestone)
          if (isCurrent && !milestone) {
            return (
              <div key={week} id={`week-${week}`} className="flex justify-center items-center h-24 relative">
                <div className="relative z-10 flex items-center justify-center">
                  <div className="absolute inset-0 bg-teal-400 rounded-full animate-ping opacity-30"></div>
                  <div className="w-10 h-10 bg-teal-500 rounded-full border-4 border-white shadow-md relative z-10" />
                </div>
                <div
                  className={`absolute w-1/2 ${
                    isLeft
                      ? "right-[50%] pr-12 text-right"
                      : "left-[50%] pl-12 text-left"
                  }`}
                >
                  <span className="text-xs font-bold text-teal-600 block uppercase tracking-widest mb-1">
                    Current
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    Week {week}
                  </span>
                </div>
              </div>
            );
          }

          // Render a Milestone Node
          return (
            <div
              key={week}
              id={`week-${week}`}
              className="flex justify-center items-center h-40 relative group"
            >
              {/* Connector branch */}
              <div
                className={`absolute w-[18%] h-[4px] bg-teal-100 z-0 rounded-full ${
                  isLeft ? "right-[50%]" : "left-[50%]"
                }`}
              ></div>

              {/* Central Badge */}
              <div
                className={`w-20 h-20 rounded-full border-[6px] border-white ${
                  isCurrent
                    ? "ring-4 ring-teal-200 shadow-lg"
                    : isPast
                    ? "shadow-md ring-1 ring-border border-white/80"
                    : "opacity-60 grayscale ring-1 ring-border shadow-sm border-white/50"
                } ${CategoryColor({
                  type: milestone!.category,
                })} flex items-center justify-center z-10 transition-transform hover:scale-110 cursor-default`}
              >
                <CategoryIcon
                  type={milestone!.category}
                  className={`w-8 h-8 ${!isPast && !isCurrent ? 'opacity-50' : 'opacity-80'}`}
                />
              </div>

              {/* Text Card */}
              <div
                className={`absolute w-1/2 flex items-center z-20 ${
                  isLeft
                    ? "right-[50%] pr-20 justify-end"
                    : "left-[50%] pl-20 justify-start"
                }`}
              >
                <div
                  className={`bg-white/80 backdrop-blur-md p-6 rounded-[1.5rem] shadow-sm border border-border/80 w-80 text-left transition-all ${
                    isCurrent ? "ring-2 ring-teal-400 shadow-md" : ""
                  } ${!isPast && !isCurrent ? "opacity-60 hover:opacity-100" : "hover:shadow-md"}`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-bold text-primary-400 uppercase tracking-widest">
                      {isCurrent && (
                        <span className="text-teal-600 mr-2">CURRENT •</span>
                      )}
                      Week {week}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg leading-tight mb-2 text-foreground">
                    {milestone!.title}
                  </h3>
                  <p className="text-sm text-primary-500 leading-relaxed font-medium">
                    {milestone!.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
