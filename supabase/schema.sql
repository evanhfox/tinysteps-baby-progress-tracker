-- Set up the database schema for Baby Progress Tracker

-- Create custom types for milestone categories
CREATE TYPE milestone_category AS ENUM ('mental', 'physical', 'sensory', 'social');

-- Table: profiles
-- Extends the auth.users table with public profile information
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Table: babies
-- Stores baby profiles linked to parents
CREATE TABLE IF NOT EXISTS public.babies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  parent_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  birth_date DATE NOT NULL,
  due_date DATE, -- For adjusted age (optional)
  photo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Table: milestones_content
-- A read-only dictionary table holding the week-by-week timeline content
CREATE TABLE IF NOT EXISTS public.milestones_content (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  week_number INTEGER NOT NULL CHECK (week_number >= 1 AND week_number <= 52),
  category milestone_category NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  UNIQUE(week_number, category)
);

-- Table: unlocked_milestones (Optional - for Achievement Report Card)
-- Tracks which milestones the baby has successfully reached
CREATE TABLE IF NOT EXISTS public.unlocked_milestones (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  baby_id UUID REFERENCES public.babies(id) ON DELETE CASCADE NOT NULL,
  milestone_id UUID REFERENCES public.milestones_content(id) ON DELETE CASCADE NOT NULL,
  unlocked_date DATE DEFAULT CURRENT_DATE,
  UNIQUE(baby_id, milestone_id)
);


-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.babies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestones_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.unlocked_milestones ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can only select and update their own profile
CREATE POLICY "Users can view own profile." ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile." ON public.profiles FOR UPDATE USING (auth.uid() = id);
-- Note: inserting a profile is usually done via an auth trigger in Supabase.

-- Babies: Parents can only view, insert, update, and delete their own babies
CREATE POLICY "Parents can view their own babies." ON public.babies FOR SELECT USING (auth.uid() = parent_id);
CREATE POLICY "Parents can insert their own babies." ON public.babies FOR INSERT WITH CHECK (auth.uid() = parent_id);
CREATE POLICY "Parents can update their own babies." ON public.babies FOR UPDATE USING (auth.uid() = parent_id);
CREATE POLICY "Parents can delete their own babies." ON public.babies FOR DELETE USING (auth.uid() = parent_id);

-- Milestones Content: Anyone can read (it's public dictionary data), but nobody can insert/update via API
CREATE POLICY "Milestones are public." ON public.milestones_content FOR SELECT USING (true);

-- Unlocked Milestones: Parents can only manage achievements for their own babies
CREATE POLICY "Parents can view their baby unlocking." ON public.unlocked_milestones FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.babies b WHERE b.id = unlocked_milestones.baby_id AND b.parent_id = auth.uid())
);
CREATE POLICY "Parents can insert their baby unlocking." ON public.unlocked_milestones FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.babies b WHERE b.id = unlocked_milestones.baby_id AND b.parent_id = auth.uid())
);
CREATE POLICY "Parents can delete their baby unlocking." ON public.unlocked_milestones FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.babies b WHERE b.id = unlocked_milestones.baby_id AND b.parent_id = auth.uid())
);

-- Setup Storage Bucket for baby photos
INSERT INTO storage.buckets (id, name, public) VALUES ('baby-photos', 'baby-photos', true) ON CONFLICT DO NOTHING;

-- Storage RLS
CREATE POLICY "Anyone can view baby photos" ON storage.objects FOR SELECT USING (bucket_id = 'baby-photos');
CREATE POLICY "Authenticated users can upload baby photos" ON storage.objects FOR INSERT WITH CHECK (
    bucket_id = 'baby-photos' AND auth.role() = 'authenticated'
);
CREATE POLICY "Users can update their uploaded photos" ON storage.objects FOR UPDATE USING (
    bucket_id = 'baby-photos' AND auth.uid() = owner
);
CREATE POLICY "Users can delete their uploaded photos" ON storage.objects FOR DELETE USING (
    bucket_id = 'baby-photos' AND auth.uid() = owner
);
