-- Supabase Database Schema for Bug Hunter Game
-- Run these commands in your Supabase SQL editor

-- Create users table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT NOT NULL,
    coins INTEGER DEFAULT 0,
    matches_played INTEGER DEFAULT 0,
    wins INTEGER DEFAULT 0,
    losses INTEGER DEFAULT 0,
    win_streak INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create gameplay_sessions table
CREATE TABLE IF NOT EXISTS public.gameplay_sessions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    bugs_solved INTEGER DEFAULT 0,
    bugs_failed INTEGER DEFAULT 0,
    total_time INTEGER DEFAULT 0, -- in seconds
    average_solve_time FLOAT DEFAULT 0,
    session_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    difficulty_level TEXT DEFAULT 'easy',
    language TEXT DEFAULT 'javascript' -- html, css, javascript
);

-- Create bug_attempts table
CREATE TABLE IF NOT EXISTS public.bug_attempts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    session_id UUID REFERENCES public.gameplay_sessions(id) ON DELETE CASCADE NOT NULL,
    bug_id TEXT NOT NULL,
    solved BOOLEAN DEFAULT FALSE,
    time_taken INTEGER DEFAULT 0, -- in seconds
    attempts_count INTEGER DEFAULT 0,
    ai_generated BOOLEAN DEFAULT FALSE,
    language TEXT DEFAULT 'javascript' -- html, css, javascript
);

-- Create ai_generated_bugs table
CREATE TABLE IF NOT EXISTS public.ai_generated_bugs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    bug_code TEXT NOT NULL,
    correct_solution TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    category TEXT NOT NULL,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    times_used INTEGER DEFAULT 0,
    success_rate FLOAT DEFAULT 0.0
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_username ON public.users(username);
CREATE INDEX IF NOT EXISTS idx_users_coins ON public.users(coins DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON public.gameplay_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_date ON public.gameplay_sessions(session_date);
CREATE INDEX IF NOT EXISTS idx_attempts_session_id ON public.bug_attempts(session_id);
CREATE INDEX IF NOT EXISTS idx_ai_bugs_difficulty ON public.ai_generated_bugs(difficulty);

-- Enable Row Level Security (temporarily disable for users table during development)
-- ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gameplay_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bug_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_generated_bugs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table (disabled during development)
-- CREATE POLICY "Users can view their own profile" ON public.users
--     FOR SELECT USING (auth.uid() = id);

-- CREATE POLICY "Users can update their own profile" ON public.users
--     FOR UPDATE USING (auth.uid() = id);

-- CREATE POLICY "Users can insert their own profile" ON public.users
--     FOR INSERT WITH CHECK (auth.uid() = id);

-- Note: RLS is disabled for users table during development for easier testing
-- Enable RLS in production with proper policies

-- RLS Policies for gameplay_sessions table
CREATE POLICY "Users can view their own sessions" ON public.gameplay_sessions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own sessions" ON public.gameplay_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for bug_attempts table
CREATE POLICY "Users can view their own attempts" ON public.bug_attempts
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.gameplay_sessions 
            WHERE id = bug_attempts.session_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert their own attempts" ON public.bug_attempts
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.gameplay_sessions 
            WHERE id = bug_attempts.session_id 
            AND user_id = auth.uid()
        )
    );

-- RLS Policies for ai_generated_bugs table (read-only for users)
CREATE POLICY "Anyone can read AI generated bugs" ON public.ai_generated_bugs
    FOR SELECT USING (true);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON public.users 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to create user profile after signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, username, email, coins, matches_played, wins, losses, win_streak)
    VALUES (
        NEW.id, 
        COALESCE(NEW.raw_user_meta_data->>'username', 'User'), 
        NEW.email,
        0, 0, 0, 0, 0
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create user profile
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
