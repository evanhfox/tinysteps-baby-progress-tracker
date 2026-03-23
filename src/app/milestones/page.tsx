import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import TopNav from "@/components/TopNav";
import { Brain, Activity, Eye, Users } from "lucide-react";
import BackToTop from "@/components/BackToTop";

type Category = "mental" | "physical" | "sensory" | "social";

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

export default async function MilestonesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch the user's profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  // Fetch all timeline milestones
  const { data: milestones } = await supabase
    .from("milestones_content")
    .select("*")
    .order("week_number", { ascending: true });

  const categories: Category[] = ["mental", "physical", "sensory", "social"];

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 font-sans">
      <TopNav 
        profileName={profile?.full_name || "Parent"} 
        profileInitial={profile?.full_name?.[0] || 'P'} 
      />

      <main className="max-w-7xl mx-auto px-6">
        <div className="mb-10 text-center max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold tracking-tight mb-4">Milestone Encyclopedia</h1>
          <p className="text-primary-500 text-lg leading-relaxed">
            The complete roadmap of your baby&apos;s first year. Browse all 52 weeks of expected milestones separated by our four core development buckets.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => {
            const catMilestones = (milestones || []).filter(m => m.category === cat);
            let bgColor = "bg-gray-50";
            let borderColor = "border-gray-200";
            let headerBgColor = "bg-gray-100";
            let titleColor = "text-gray-900";
            
            switch(cat) {
               case "mental": 
                  bgColor = "bg-[#f4f8fb]"; 
                  borderColor = "border-blue-100"; 
                  headerBgColor = "bg-blue-50";
                  titleColor = "text-blue-900";
                  break;
               case "physical": 
                  bgColor = "bg-[#f4fbf6]"; 
                  borderColor = "border-green-100"; 
                  headerBgColor = "bg-green-50";
                  titleColor = "text-green-900";
                  break;
               case "sensory": 
                  bgColor = "bg-[#fbf4f8]"; 
                  borderColor = "border-pink-100"; 
                  headerBgColor = "bg-pink-50";
                  titleColor = "text-pink-900";
                  break;
               case "social": 
                  bgColor = "bg-[#fbf9f4]"; 
                  borderColor = "border-yellow-100"; 
                  headerBgColor = "bg-yellow-50";
                  titleColor = "text-yellow-900";
                  break;
            }

            return (
              <div key={cat} className={`rounded-[2rem] border ${borderColor} ${bgColor} shadow-sm flex flex-col h-[75vh] relative mt-6`}>
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm border border-border z-10">
                   <CategoryIcon type={cat} className="w-6 h-6 opacity-80" />
                </div>
                <div className={`pt-8 pb-4 px-4 ${headerBgColor} border-b ${borderColor} rounded-t-[2rem] flex flex-col items-center justify-center gap-1`}>
                  <h2 className={`font-bold text-lg capitalize ${titleColor}`}>{cat} Skills</h2>
                  <p className="text-xs font-bold uppercase tracking-widest text-primary-400">{catMilestones.length} Milestones</p>
                </div>
                <div className="p-4 sm:p-6 overflow-y-auto flex flex-col gap-4 scrollbar-thin scrollbar-thumb-primary-200 rounded-b-[2rem]">
                  {catMilestones.map((milestone) => (
                    <div key={milestone.id} className="bg-white rounded-2xl p-5 shadow-sm border border-border/60 hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-2 mb-2">
                         <span className="text-[10px] bg-primary-50 px-2 py-1 rounded font-bold text-primary-500 uppercase tracking-widest">
                           Week {milestone.week_number}
                         </span>
                      </div>
                      <h4 className="font-bold text-[15px] leading-tight text-foreground mb-2">{milestone.title}</h4>
                      <p className="text-sm text-primary-500 leading-relaxed font-medium">{milestone.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </main>
      <BackToTop />
    </div>
  );
}
