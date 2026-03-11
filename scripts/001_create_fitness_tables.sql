-- APEX Fitness Tracker - Database Schema
-- Tablas para persistir datos de entrenamiento, nutricion, suplementos y recuperacion

-- =============================================
-- 1. PROFILES TABLE (extends auth.users)
-- =============================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  age INTEGER DEFAULT 26,
  height_cm NUMERIC(5,1) DEFAULT 180,
  weight_kg NUMERIC(5,1) DEFAULT 76,
  athlete_level TEXT DEFAULT 'advanced' CHECK (athlete_level IN ('beginner', 'intermediate', 'advanced')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_delete_own" ON public.profiles FOR DELETE USING (auth.uid() = id);

-- =============================================
-- 2. USER SETTINGS TABLE (fase actual, preferencias)
-- =============================================
CREATE TABLE IF NOT EXISTS public.user_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  current_phase TEXT DEFAULT 'volumen' CHECK (current_phase IN ('volumen', 'definicion')),
  maintenance_calories INTEGER DEFAULT 2728,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "settings_select_own" ON public.user_settings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "settings_insert_own" ON public.user_settings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "settings_update_own" ON public.user_settings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "settings_delete_own" ON public.user_settings FOR DELETE USING (auth.uid() = user_id);

-- =============================================
-- 3. MACROS TABLE (registro diario de macros)
-- =============================================
CREATE TABLE IF NOT EXISTS public.daily_macros (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  phase TEXT NOT NULL CHECK (phase IN ('volumen', 'definicion')),
  target_calories INTEGER NOT NULL,
  target_protein INTEGER NOT NULL,
  target_fat INTEGER NOT NULL,
  target_carbs INTEGER NOT NULL,
  consumed_calories INTEGER DEFAULT 0,
  consumed_protein INTEGER DEFAULT 0,
  consumed_fat INTEGER DEFAULT 0,
  consumed_carbs INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

ALTER TABLE public.daily_macros ENABLE ROW LEVEL SECURITY;

CREATE POLICY "macros_select_own" ON public.daily_macros FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "macros_insert_own" ON public.daily_macros FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "macros_update_own" ON public.daily_macros FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "macros_delete_own" ON public.daily_macros FOR DELETE USING (auth.uid() = user_id);

-- =============================================
-- 4. WORKOUT SESSIONS TABLE (sesiones de entrenamiento)
-- =============================================
CREATE TABLE IF NOT EXISTS public.workout_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  workout_type TEXT NOT NULL CHECK (workout_type IN ('push', 'pull', 'legs', 'upper', 'lower')),
  completed BOOLEAN DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date, workout_type)
);

ALTER TABLE public.workout_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "workouts_select_own" ON public.workout_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "workouts_insert_own" ON public.workout_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "workouts_update_own" ON public.workout_sessions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "workouts_delete_own" ON public.workout_sessions FOR DELETE USING (auth.uid() = user_id);

-- =============================================
-- 5. EXERCISE LOGS TABLE (registro de series por ejercicio)
-- =============================================
CREATE TABLE IF NOT EXISTS public.exercise_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.workout_sessions(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  exercise_name TEXT NOT NULL,
  workout_type TEXT NOT NULL CHECK (workout_type IN ('push', 'pull', 'legs', 'upper', 'lower')),
  target_sets INTEGER NOT NULL,
  completed_sets INTEGER DEFAULT 0,
  weight_kg NUMERIC(5,1),
  reps_per_set INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date, exercise_name)
);

ALTER TABLE public.exercise_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "exercises_select_own" ON public.exercise_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "exercises_insert_own" ON public.exercise_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "exercises_update_own" ON public.exercise_logs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "exercises_delete_own" ON public.exercise_logs FOR DELETE USING (auth.uid() = user_id);

-- =============================================
-- 6. SUPPLEMENT LOGS TABLE (registro de suplementos)
-- =============================================
CREATE TABLE IF NOT EXISTS public.supplement_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  supplement_id TEXT NOT NULL,
  supplement_name TEXT NOT NULL,
  dose TEXT NOT NULL,
  taken BOOLEAN DEFAULT FALSE,
  taken_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date, supplement_id)
);

ALTER TABLE public.supplement_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "supplements_select_own" ON public.supplement_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "supplements_insert_own" ON public.supplement_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "supplements_update_own" ON public.supplement_logs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "supplements_delete_own" ON public.supplement_logs FOR DELETE USING (auth.uid() = user_id);

-- =============================================
-- 7. RECOVERY LOGS TABLE (HRV, sueno, recuperacion)
-- =============================================
CREATE TABLE IF NOT EXISTS public.recovery_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  hrv_rmssd INTEGER,
  sleep_hours NUMERIC(3,1),
  recovery_score INTEGER,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

ALTER TABLE public.recovery_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "recovery_select_own" ON public.recovery_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "recovery_insert_own" ON public.recovery_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "recovery_update_own" ON public.recovery_logs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "recovery_delete_own" ON public.recovery_logs FOR DELETE USING (auth.uid() = user_id);

-- =============================================
-- 8. TRIGGER: Auto-create profile on signup
-- =============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NULL)
  )
  ON CONFLICT (id) DO NOTHING;

  -- Also create default settings
  INSERT INTO public.user_settings (user_id, current_phase)
  VALUES (NEW.id, 'volumen')
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- 9. Indexes for better query performance
-- =============================================
CREATE INDEX IF NOT EXISTS idx_daily_macros_user_date ON public.daily_macros(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_workout_sessions_user_date ON public.workout_sessions(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_exercise_logs_user_date ON public.exercise_logs(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_supplement_logs_user_date ON public.supplement_logs(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_recovery_logs_user_date ON public.recovery_logs(user_id, date DESC);

-- =============================================
-- 10. Enable realtime for all tables (run separately if needed)
-- =============================================
-- Note: Run these commands manually in Supabase SQL Editor if realtime is needed
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.user_settings;
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.daily_macros;
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.workout_sessions;
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.exercise_logs;
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.supplement_logs;
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.recovery_logs;
