// Gemini AI Client for Bug Generation
// Handles AI-powered bug generation and caching

import { config } from './config.js';

class GeminiClient {
    constructor() {
        this.apiKey = config.gemini.apiKey;
        this.baseUrl = 'https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent';
        this.cache = new Map();
        this.cacheExpiry = 24 * 60 * 60 * 1000; // 24 hours
    }

    // Generate a bug using Gemini AI
    async generateBug(difficulty = 'easy', category = 'syntax', language = 'javascript') {
        const cacheKey = `${difficulty}-${category}-${language}`;
        
        // Check cache first
        if (this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey);
            if (Date.now() - cached.timestamp < this.cacheExpiry) {
                console.log('Using cached bug:', cacheKey);
                return cached.data;
            }
        }

        try {
            const prompt = this.createPrompt(difficulty, category, language);
            const response = await this.callGeminiAPI(prompt);
            
            if (response) {
                // Cache the result
                this.cache.set(cacheKey, {
                    data: response,
                    timestamp: Date.now()
                });
                
                return response;
            }
        } catch (error) {
            console.error('Error generating AI bug:', error);
            throw new Error('AI generation failed and fallback is disabled');
        }

        throw new Error('AI generation failed and fallback is disabled');
    }

    // Create prompt for Gemini
    createPrompt(difficulty, category, language = 'javascript') {
        const languagePrompts = {
            html: {
                easy: 'simple HTML errors: unclosed tags, missing quotes in attributes, misspelled tags',
                medium: 'semantic HTML issues, accessibility errors (missing alt text, invalid ARIA), improper nesting',
                hard: 'complex HTML structure bugs, form validation attributes, data attributes misuse'
            },
            css: {
                easy: 'basic CSS syntax errors: missing semicolons, invalid property names, unclosed brackets',
                medium: 'CSS specificity issues, incorrect selector syntax, flexbox/grid mistakes',
                hard: 'advanced CSS bugs: animation timing, pseudo-element errors, complex media queries'
            },
            javascript: {
                easy: 'simple syntax errors, missing semicolons, typos',
                medium: 'logical errors, incorrect operators, scope issues',
                hard: 'complex bugs involving closures, async operations, or advanced concepts'
            }
        };

        const categoryDescriptions = {
            syntax: 'syntax errors, missing brackets, semicolons, typos',
            logic: 'logical errors, incorrect conditions, wrong operators',
            type: 'type-related errors, incorrect data types, type coercion',
            scope: 'variable scope issues, hoisting problems, closure bugs'
        };

        const languageExamples = {
            html: `{
  "buggyCode": "<div class='container>\n  <h1>Welcome</h1>\n</div>",
  "correctSolution": "<div class='container'>",
  "explanation": "Missing closing quote in class attribute",
  "difficulty": "${difficulty}",
  "category": "${category}"
}`,
            css: `{
  "buggyCode": ".container {\n  color: blue\n  font-size: 16px;\n}",
  "correctSolution": "color: blue;",
  "explanation": "Missing semicolon after color property",
  "difficulty": "${difficulty}",
  "category": "${category}"
}`,
            javascript: `{
  "buggyCode": "function greet(name) {\n  console.log('Hello, ' + name)\n}",
  "correctSolution": "console.log('Hello, ' + name);",
  "explanation": "Missing semicolon at the end of the console.log statement",
  "difficulty": "${difficulty}",
  "category": "${category}"
}`
        };

        return `Generate a ${language.toUpperCase()} code bug with the following requirements:
- Difficulty: ${difficulty} (${languagePrompts[language][difficulty]})
- Category: ${category} (${categoryDescriptions[category]})
- Provide 3-8 lines of buggy ${language.toUpperCase()} code
- Make it educational and realistic
- Include a clear, single-line fix

Return ONLY a valid JSON object with this exact structure:
{
  "buggyCode": "the buggy ${language.toUpperCase()} code here",
  "correctSolution": "the exact corrected line here",
  "explanation": "brief explanation of the bug",
  "difficulty": "${difficulty}",
  "category": "${category}"
}

Example format:
${languageExamples[language]}`;
    }

    // Call Gemini API
    async callGeminiAPI(prompt) {
        try {
            const response = await fetch(`${this.baseUrl}?key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        role: 'user',
                        parts: [{ text: prompt }]
                    }],
                    generationConfig: {
                        temperature: 0.7,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 1024,
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`API request failed: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                const content = data.candidates[0].content.parts[0].text;
                
                // Try to parse JSON from the response
                const jsonMatch = content.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    const bugData = JSON.parse(jsonMatch[0]);
                    
                    // Validate the response structure
                    if (bugData.buggyCode && bugData.correctSolution) {
                        return bugData;
                    }
                }
            }

            throw new Error('Invalid response format from Gemini API');
        } catch (error) {
            console.error('Gemini API error:', error);
            throw error;
        }
    }

    // Fallback bugs when AI fails - now throws error instead
    getFallbackBug(difficulty, category) {
        throw new Error('AI generation failed and fallback is disabled');
    }

    // Generate multiple bugs at once
    async generateMultipleBugs(count = 5, difficulty = 'easy', category = 'syntax', language = 'javascript') {
        const bugs = [];
        
        for (let i = 0; i < count; i++) {
            try {
                const bug = await this.generateBug(difficulty, category, language);
                bugs.push(bug);
                
                // Add small delay to avoid rate limiting
                await new Promise(resolve => setTimeout(resolve, 100));
            } catch (error) {
                console.error(`Error generating bug ${i + 1}:`, error);
                throw error; // Don't use fallback, throw error instead
            }
        }
        
        return bugs;
    }

    // Generate hint for a bug
    async generateHint(buggyCode, attempts = 0) {
        const hintPrompts = {
            0: "Give a subtle hint about what might be wrong",
            1: "Give a more specific hint about the error type",
            2: "Give a direct hint about the specific line that needs fixing"
        };

        const prompt = `Given this JavaScript code with a bug, provide a helpful hint for a student:

Code: ${buggyCode}

Hint level: ${hintPrompts[attempts] || hintPrompts[2]}

Return only a brief, helpful hint (1-2 sentences max).`;

        try {
            const response = await this.callGeminiAPI(prompt);
            return response.explanation || "Look carefully at the syntax and logic.";
        } catch (error) {
            console.error('Error generating hint:', error);
            return "Look carefully at the syntax and logic.";
        }
    }

    // Clear cache
    clearCache() {
        this.cache.clear();
        console.log('Gemini cache cleared');
    }

    // Get cache stats
    getCacheStats() {
        return {
            size: this.cache.size,
            keys: Array.from(this.cache.keys())
        };
    }
}

// Create and export singleton instance
export const geminiClient = new GeminiClient();
