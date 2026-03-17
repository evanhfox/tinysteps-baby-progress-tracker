"use client";

import { Brain, Activity, Eye, Users } from "lucide-react";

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

export default function AchievementReportCard({
  milestones,
  currentWeek,
  babyName,
}: {
  babyName: string;
  milestones: Milestone[];
  currentWeek: number;
}) {
  const categories: Category[] = ["mental", "physical", "sensory", "social"];
  
  return (
    <div className="bg-white border border-border rounded-3xl p-10 shadow-sm relative overflow-hidden">
      {/* Decorative BG */}
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-yellow-100/50 rounded-full blur-[100px] pointer-events-none" />

      <div className="text-center mb-10 relative z-10">
        <h3 className="text-xs font-bold text-primary-400 tracking-widest uppercase mb-1">
          Growth Progress
        </h3>
        <p className="text-xl font-bold text-foreground">
          {babyName}&apos;s Development Journey
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 relative z-10">
        {categories.map((cat) => {
          const catMilestones = milestones.filter(m => m.category === cat);
          const total = catMilestones.length;
          const unlocked = catMilestones.filter(m => m.week_number <= currentWeek).length;
          const percent = total > 0 ? Math.round((unlocked / total) * 100) : 0;
          
          let strokeColor = "";
          switch(cat) {
            case "mental": strokeColor = "text-blue-500"; break;
            case "physical": strokeColor = "text-green-500"; break;
            case "sensory": strokeColor = "text-pink-500"; break;
            case "social": strokeColor = "text-yellow-500"; break;
          }

          const radius = 48;
          const circum = 2 * Math.PI * radius;
          const dashOffset = circum - (percent / 100) * circum;

          return (
            <div key={cat} className="flex flex-col items-center group">
               <div className="relative w-32 h-32 flex items-center justify-center mb-4">
                  <svg className="w-full h-full transform -rotate-90 absolute inset-0 drop-shadow-sm">
                    <circle cx="64" cy="64" r={radius} stroke="currentColor" strokeWidth="12" fill="transparent" className="text-primary-100" />
                    <circle 
                      cx="64" cy="64" r={radius} 
                      stroke="currentColor" strokeWidth="12" fill="transparent" 
                      className={`${strokeColor} transition-all duration-1000 ease-out`}
                      strokeDasharray={circum}
                      strokeDashoffset={dashOffset}
                      strokeLinecap="round" 
                    />
                  </svg>
                  <div className="relative z-10 w-[72px] h-[72px] bg-white rounded-full flex flex-col items-center justify-center shadow-sm border border-border group-hover:scale-105 transition-transform">
                    <span className="font-bold text-xl text-foreground">{percent}%</span>
                  </div>
               </div>
               <div className="mt-2 text-center">
                 <div className="flex items-center justify-center gap-2 mb-1">
                   <CategoryIcon type={cat} className="w-4 h-4 opacity-80" />
                   <h4 className="font-bold text-lg capitalize text-foreground">{cat}</h4>
                 </div>
                 <p className="text-xs font-bold text-primary-400 uppercase tracking-widest">{unlocked} / {total} unlocked</p>
               </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
