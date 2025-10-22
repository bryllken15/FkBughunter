// Supabase Client Library
// Handles authentication and database operations

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { config } from './config.js';

// Initialize Supabase client
const supabase = createClient(config.supabase.url, config.supabase.anonKey);

// Authentication Functions
export const auth = {
    // Sign up new user
    async signUp(email, password, username) {
        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        username: username
                    }
                }
            });

            if (error) throw error;

            // Note: User profile will be created by the database trigger
            // when the user confirms their email and signs in for the first time
            console.log('User signup successful, profile will be created on first login');

            return { data, error: null };
        } catch (error) {
            console.error('Sign up error:', error);
            return { data: null, error };
        }
    },

    // Sign in existing user
    async signIn(email, password) {
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (error) throw error;
            return { data, error: null };
        } catch (error) {
            console.error('Sign in error:', error);
            return { data: null, error };
        }
    },

    // Sign out user
    async signOut() {
        try {
            const { error } = await supabase.auth.signOut();
            if (error) throw error;
            return { error: null };
        } catch (error) {
            console.error('Sign out error:', error);
            return { error };
        }
    },

    // Get current user
    async getCurrentUser() {
        try {
            const { data: { user }, error } = await supabase.auth.getUser();
            if (error) throw error;
            return { user, error: null };
        } catch (error) {
            console.error('Get current user error:', error);
            return { user: null, error };
        }
    },

    // Listen to auth state changes
    onAuthStateChange(callback) {
        return supabase.auth.onAuthStateChange(callback);
    },

    // Reset password
    async resetPassword(email) {
        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/index.html`
            });
            if (error) throw error;
            return { error: null };
        } catch (error) {
            console.error('Password reset error:', error);
            return { error };
        }
    }
};

// Database Functions
export const db = {
    // Get user profile
    async getUserProfile(userId) {
        try {
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .eq('id', userId)
                .single();

            if (error) throw error;
            return { data, error: null };
        } catch (error) {
            console.error('Get user profile error:', error);
            return { data: null, error };
        }
    },

    // Update user profile
    async updateUserProfile(userId, updates) {
        try {
            const { data, error } = await supabase
                .from('users')
                .update(updates)
                .eq('id', userId)
                .select()
                .single();

            if (error) throw error;
            return { data, error: null };
        } catch (error) {
            console.error('Update user profile error:', error);
            return { data: null, error };
        }
    },

    // Save gameplay session
    async saveGameplaySession(sessionData) {
        try {
            const { data, error } = await supabase
                .from('gameplay_sessions')
                .insert(sessionData)
                .select()
                .single();

            if (error) throw error;
            return { data, error: null };
        } catch (error) {
            console.error('Save gameplay session error:', error);
            return { data: null, error };
        }
    },

    // Save bug attempt
    async saveBugAttempt(attemptData) {
        try {
            const { data, error } = await supabase
                .from('bug_attempts')
                .insert(attemptData)
                .select()
                .single();

            if (error) throw error;
            return { data, error: null };
        } catch (error) {
            console.error('Save bug attempt error:', error);
            return { data: null, error };
        }
    },

    // Get leaderboard
    async getLeaderboard(limit = 10) {
        try {
            const { data, error } = await supabase
                .from('users')
                .select('username, coins, wins, matches_played')
                .order('coins', { ascending: false })
                .limit(limit);

            if (error) throw error;
            return { data, error: null };
        } catch (error) {
            console.error('Get leaderboard error:', error);
            return { data: null, error };
        }
    },

    // Get user's recent sessions
    async getUserSessions(userId, limit = 10) {
        try {
            const { data, error } = await supabase
                .from('gameplay_sessions')
                .select('*')
                .eq('user_id', userId)
                .order('session_date', { ascending: false })
                .limit(limit);

            if (error) throw error;
            return { data, error: null };
        } catch (error) {
            console.error('Get user sessions error:', error);
            return { data: null, error };
        }
    },

    // Get AI generated bugs
    async getAIGeneratedBugs(difficulty, limit = 5) {
        try {
            const { data, error } = await supabase
                .from('ai_generated_bugs')
                .select('*')
                .eq('difficulty', difficulty)
                .order('success_rate', { ascending: false })
                .limit(limit);

            if (error) throw error;
            return { data, error: null };
        } catch (error) {
            console.error('Get AI generated bugs error:', error);
            return { data: null, error };
        }
    },

    // Save AI generated bug
    async saveAIGeneratedBug(bugData) {
        try {
            const { data, error } = await supabase
                .from('ai_generated_bugs')
                .insert(bugData)
                .select()
                .single();

            if (error) throw error;
            return { data, error: null };
        } catch (error) {
            console.error('Save AI generated bug error:', error);
            return { data: null, error };
        }
    },

    // Update AI bug usage stats
    async updateAIBugStats(bugId, solved) {
        try {
            // First get current stats
            const { data: bug, error: fetchError } = await supabase
                .from('ai_generated_bugs')
                .select('times_used, success_rate')
                .eq('id', bugId)
                .single();

            if (fetchError) throw fetchError;

            // Calculate new stats
            const newTimesUsed = (bug.times_used || 0) + 1;
            const currentSuccesses = (bug.success_rate || 0) * (bug.times_used || 0);
            const newSuccesses = currentSuccesses + (solved ? 1 : 0);
            const newSuccessRate = newSuccesses / newTimesUsed;

            // Update the bug
            const { error } = await supabase
                .from('ai_generated_bugs')
                .update({
                    times_used: newTimesUsed,
                    success_rate: newSuccessRate
                })
                .eq('id', bugId);

            if (error) throw error;
            return { error: null };
        } catch (error) {
            console.error('Update AI bug stats error:', error);
            return { error };
        }
    }
};

// Export the supabase client for direct use if needed
export { supabase };
