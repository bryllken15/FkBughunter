// Configuration for Supabase and Gemini AI
// This file loads environment variables from .env.local

// Supabase Configuration
const SUPABASE_URL = 'https://xnpjvskrvczsadoakfpq.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhucGp2c2tydmN6c2Fkb2FrZnBxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjExMDI1MTMsImV4cCI6MjA3NjY3ODUxM30.4RS4MLMKCV7CzTodPb1d1o4SHWYai4bp3kA98AVHf6s';

// Gemini AI Configuration
const GEMINI_API_KEY = 'AIzaSyA0L0URQAS16OumwqEpxcbSTxj12y2bCKk';

// Export configuration
export const config = {
    supabase: {
        url: SUPABASE_URL,
        anonKey: SUPABASE_ANON_KEY
    },
    gemini: {
        apiKey: GEMINI_API_KEY
    }
};

// Game Configuration
export const gameConfig = {
    // All bugs are AI-generated
    aiGeneratedBugsRatio: 1.0,  // 100% AI
    
    // Language configurations
    languages: ['html', 'css', 'javascript'],
    languageColors: {
        html: '#E34F26',
        css: '#1572B6',
        javascript: '#F7DF1E'
    },
    
    // Rewards (coins)
    rewards: {
        easy: 10,
        medium: 25,
        hard: 50,
        speedBonus: 5, // bonus for solving in < 10 seconds
        speedBonusThreshold: 10 // seconds
    },
    
    // Difficulty settings
    difficulties: {
        easy: {
            timeLimit: 30,
            hintAfterAttempts: 2
        },
        medium: {
            timeLimit: 25,
            hintAfterAttempts: 2
        },
        hard: {
            timeLimit: 20,
            hintAfterAttempts: 1
        }
    }
};
