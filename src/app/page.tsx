import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import MilestoneTimeline from "@/components/MilestoneTimeline";
import AchievementReportCard from "@/components/AchievementReportCard";
import BackToTop from "@/components/BackToTop";
import TopNav from "@/components/TopNav";
import { differenceInWeeks } from "date-fns";
import { Pencil, Footprints } from "lucide-react";

export default async function DashboardPage() {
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

  // Fetch the user's babies
  const { data: babies } = await supabase
    .from("babies")
    .select("*")
    .eq("parent_id", user.id);

  // Fetch all timeline milestones
  const { data: milestones } = await supabase
    .from("milestones_content")
    .select("*")
    .order("week_number", { ascending: true });

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      <TopNav 
        profileName={profile?.full_name || "Parent"} 
        profileInitial={profile?.full_name?.[0] || 'P'} 
      />

      <main className="max-w-5xl mx-auto px-6">
        {babies && babies.length > 0 ? (
          <div className="grid gap-16">
            {babies.map((baby) => {
              const currentWeek = Math.max(
                1,
                differenceInWeeks(new Date(), new Date(baby.birth_date)),
              );

              return (
                <div key={baby.id} className="grid gap-12">
                  <div className="flex flex-col md:flex-row items-center justify-between bg-white p-6 rounded-3xl border border-border shadow-sm">
                    <div className="flex items-center gap-6">
                       <div className="w-16 h-16 rounded-full bg-teal-50 flex items-center justify-center border-4 border-teal-100">
                           <span className="text-3xl font-bold text-teal-600">{baby.name[0]}</span>
                       </div>
                       <div>
                         <div className="flex items-center gap-3">
                           <h2 className="text-2xl font-bold">
                             {baby.name}&apos;s Trail
                           </h2>
                           <Link
                             href={`/edit-baby/${baby.id}`}
                             className="p-1.5 text-primary-300 hover:text-teal-600 hover:bg-teal-50 rounded-md transition-colors"
                             title="Edit Baby Profile"
                           >
                             <Pencil className="w-5 h-5" />
                           </Link>
                         </div>
                         <p className="text-primary-500 text-sm mt-1 font-medium">
                           Born: {new Date(baby.birth_date).toLocaleDateString()}
                         </p>
                       </div>
                    </div>
                    <div className="mt-4 md:mt-0 px-5 py-2.5 bg-teal-50 text-teal-700 rounded-full font-bold text-sm tracking-wide uppercase">
                       Week {currentWeek}
                    </div>
                  </div>

                  <div id="timeline-section" className="bg-[#fcfdfd] pt-8 pb-16 rounded-[2.5rem] border border-border/50 shadow-inner overflow-hidden">
                    <div className="max-w-4xl mx-auto px-6 mb-8 text-center">
                      <p className="text-xs font-bold text-primary-400 tracking-widest uppercase mb-2">Disclaimer</p>
                      <p className="text-sm text-primary-500 bg-teal-50/50 p-4 rounded-xl border border-teal-100/50">
                        Every baby develops at their own pace. This timeline is based on guidelines from the American Academy of Pediatrics (AAP) and is intended as a helpful guide, not a medical diagnostic tool. If you have concerns about your baby&apos;s development, please consult your pediatrician.
                      </p>
                    </div>
                    <MilestoneTimeline
                      birthDate={baby.birth_date}
                      milestones={milestones || []}
                    />
                  </div>

                  <div id="badges-section">
                    <AchievementReportCard
                      babyName={baby.name}
                      currentWeek={currentWeek}
                      milestones={milestones || []}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-24 rounded-3xl border-2 border-dashed border-border bg-white shadow-sm">
            <h2 className="text-2xl font-bold mb-3">
              Welcome to Tiny Steps!
            </h2>
            <p className="text-primary-500 mb-8 max-w-md mx-auto text-lg">
              It looks like you haven&apos;t added a baby profile yet. Let&apos;s get
              started by creating one so we can track those milestones.
            </p>
            <Link
              href="/add-baby"
              className="inline-flex items-center gap-2 bg-teal-500 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-teal-600 hover:scale-[1.02] transition-all shadow-md"
            >
              <Footprints className="w-5 h-5" />
              Add Baby Profile
            </Link>
          </div>
        )}
      </main>
      <BackToTop />
    </div>
  );
}
