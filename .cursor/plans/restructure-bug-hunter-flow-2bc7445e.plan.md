<!-- 2bc7445e-2e58-4212-a6ef-137780e3ca6c 5320f7a7-fb46-498b-890e-5d6e05c2d881 -->
# Add Language Selection to Bug Hunter Game

## Overview

Add a language selection step before difficulty selection. Players will choose HTML, CSS, or JavaScript, then proceed to difficulty selection. Each language will have:

- Language-specific bugs (HTML bugs for HTML, CSS bugs for CSS, JS bugs for JS)
- AI-generated bugs specific to the selected language via Gemini
- SVG logos for each language
- Separate leaderboards per language

## New Game Flow

```
Dashboard → Play Now → 
  Language Selection (HTML/CSS/JavaScript) → 
  Difficulty Selection (Easy/Medium/Hard) → 
  Game Lobby → Gameplay → Win/Loss → 
  Continue or Return
```

## Phase 1: Update Database Schema

### Add Language Column

Update `supabase-schema.sql` to support language tracking:

- Add `language` column to `gameplay_sessions` table (html, css, javascript)
- Add `language` column to `bug_attempts` table
- Update leaderboard queries to filter by language
- Create language-specific leaderboard views
```sql
-- Add language support
ALTER TABLE gameplay_sessions ADD COLUMN language TEXT DEFAULT 'javascript';
ALTER TABLE bug_attempts ADD COLUMN language TEXT DEFAULT 'javascript';
```


## Phase 2: Create Language Selection Screen

### HTML Structure (bug_hunter.html)

Add new language selection screen before difficulty screen:

```html
<div id="language-screen" class="active">
    <h1>Choose Language</h1>
    <div class="language-cards">
        <div class="language-card html" data-language="html">
            <div class="language-icon">
                <!-- HTML5 SVG logo -->
            </div>
            <h3>HTML</h3>
            <p>Structure & Markup</p>
        </div>
        <div class="language-card css" data-language="css">
            <div class="language-icon">
                <!-- CSS3 SVG logo -->
            </div>
            <h3>CSS</h3>
            <p>Styling & Design</p>
        </div>
        <div class="language-card javascript" data-language="javascript">
            <div class="language-icon">
                <!-- JavaScript SVG logo -->
            </div>
            <h3>JavaScript</h3>
            <p>Logic & Interaction</p>
        </div>
    </div>
</div>
```

### CSS Styling (bug_hunter_style.css)

Style the language selection cards:

- Large cards in a 3-column layout
- SVG logo display (official HTML5/CSS3/JS logos)
- Color coding: Orange (#E34F26) for HTML, Blue (#1572B6) for CSS, Yellow (#F7DF1E) for JavaScript
- Hover effects and transitions
- Responsive design for mobile

## Phase 3: Add SVG Logos

Create SVG files or inline SVGs for each language:

- **HTML5 Logo**: Orange shield with white "5"
- **CSS3 Logo**: Blue shield with white "3"
- **JavaScript Logo**: Yellow square with black "JS"

Use official logos from their respective organizations.

## Phase 4: Create Language-Specific Bug Libraries

### Update bug_hunter_script.js

Add bug libraries for each language:

```javascript
const bugLibraries = {
    html: [
        {
            id: 'html-1',
            buggyCode: '<div class="container>\n  <h1>Welcome</h1>\n</div>',
            correctSolution: '<div class="container">',
            description: 'Missing closing quote in class attribute'
        },
        // ... more HTML bugs (unclosed tags, missing attributes, invalid nesting, etc.)
    ],
    css: [
        {
            id: 'css-1',
            buggyCode: '.container {\n  color: blue\n  font-size: 16px;\n}',
            correctSolution: 'color: blue;',
            description: 'Missing semicolon after color property'
        },
        // ... more CSS bugs (missing semicolons, invalid properties, syntax errors, etc.)
    ],
    javascript: [
        // ... existing JavaScript bugs
    ]
};
```

## Phase 5: Update Gemini AI Integration

### Modify gemini-client.js

Update AI prompts to generate language-specific bugs:

```javascript
async generateBug(difficulty, bugType, language) {
    const languagePrompts = {
        html: `Generate a ${difficulty} HTML bug with ${bugType} errors. 
               Focus on: unclosed tags, missing attributes, invalid nesting, 
               accessibility issues, semantic HTML mistakes.`,
        css: `Generate a ${difficulty} CSS bug with ${bugType} errors.
               Focus on: missing semicolons, invalid selectors, specificity issues,
               flexbox/grid mistakes, responsive design errors.`,
        javascript: `Generate a ${difficulty} JavaScript bug with ${bugType} errors.
               Focus on: syntax errors, logic bugs, scope issues, async problems.`
    };
    
    // Use language-specific prompt for AI generation
}
```

## Phase 6: Update Game Flow State Management

### Update bug_hunter_script.js

Add language state and functions:

```javascript
const GAME_STATES = {
    LANGUAGE_SELECT: 'language_select',  // NEW
    DIFFICULTY_SELECT: 'difficulty_select',
    LOBBY: 'lobby',
    PLAYING: 'playing',
    WIN: 'win',
    LOSS: 'loss'
};

let currentLanguage = 'javascript';  // NEW

// New functions
function showLanguageSelection() {
    hideAllScreens();
    languageScreen.classList.add('active');
    gameState = GAME_STATES.LANGUAGE_SELECT;
}

function selectLanguage(language) {
    currentLanguage = language;
    showDifficultySelection();
}

function getBugsForLanguage() {
    return bugLibraries[currentLanguage] || bugLibraries.javascript;
}
```

## Phase 7: Update Lobby Screen

### Show Selected Language

Update lobby screen to display:

- Selected language with icon
- Language-specific stats
- Language badge/indicator
```html
<div class="stat-item">
    <span class="stat-label">Language:</span>
    <span id="lobby-language">JavaScript</span>
</div>
```


## Phase 8: Update Leaderboard System

### Modify dashboard.js

Add language filter to leaderboard:

```javascript
async function loadLeaderboard(language = 'all') {
    const query = language === 'all' 
        ? db.getLeaderboard()
        : db.getLeaderboardByLanguage(language);
    
    // Display language tabs: All | HTML | CSS | JavaScript
}
```

### Update supabase-client.js

Add language-specific leaderboard query:

```javascript
async getLeaderboardByLanguage(language, limit = 10) {
    const { data, error } = await supabase
        .from('users')
        .select('username, coins, matches_played, wins')
        .order('coins', { ascending: false })
        .limit(limit);
    
    // Filter by language in gameplay_sessions
    return { data, error };
}
```

## Phase 9: Update Session Tracking

### Save Language Data

Update session saving to include language:

```javascript
sessionData = {
    language: currentLanguage,  // NEW
    bugs_solved: 0,
    bugs_failed: 0,
    difficulty_level: currentDifficulty,
    // ... other fields
};
```

## Phase 10: Update Configuration

### config.js

Add language-specific configurations:

```javascript
gameConfig: {
    languages: ['html', 'css', 'javascript'],
    languageColors: {
        html: '#E34F26',
        css: '#1572B6',
        javascript: '#F7DF1E'
    },
    // ... existing config
}
```

## Implementation Order

1. **Update database schema** - Add language columns
2. **Create SVG logos** - Official language logos
3. **Create language selection screen** - HTML/CSS
4. **Add language-specific bug libraries** - HTML, CSS, JS bugs
5. **Update game state management** - Add language state
6. **Update Gemini AI integration** - Language-specific prompts
7. **Update lobby and results screens** - Show language info
8. **Update leaderboard system** - Language filtering
9. **Test complete flow** - All languages and difficulties
10. **Verify functionality** - Ensure all features work

## File Changes

**Modified Files:**

- `supabase-schema.sql` - Add language columns
- `bug_hunter.html` - Add language selection screen
- `bug_hunter_style.css` - Style language cards and logos
- `bug_hunter_script.js` - Language state, bug libraries, flow control
- `gemini-client.js` - Language-specific AI prompts
- `dashboard.js` - Language-filtered leaderboard
- `supabase-client.js` - Language-specific queries
- `config.js` - Language configurations

## Success Criteria

- ✅ Language selection screen displays with SVG logos
- ✅ Each language has specific bug types
- ✅ AI generates language-appropriate bugs
- ✅ Game flow: Language → Difficulty → Lobby → Play
- ✅ Session data saves language information
- ✅ Leaderboards filter by language
- ✅ All existing features preserved
- ✅ Smooth transitions between all screens
- ✅ Mobile responsive design

## To-dos

- [ ] Update database schema with language columns
- [ ] Create/add SVG logos for HTML, CSS, JavaScript
- [ ] Create language selection screen HTML
- [ ] Style language selection screen
- [ ] Create bug libraries for HTML and CSS
- [ ] Update game state management for language
- [ ] Update Gemini AI for language-specific generation
- [ ] Update lobby to show selected language
- [ ] Add language filtering to leaderboards
- [ ] Update session tracking with language data
- [ ] Test complete flow with all languages
- [ ] Verify all existing features still work

### To-dos

- [ ] Update bug_hunter.html with new screen structure (difficulty, lobby, win/loss)
- [ ] Update bug_hunter_style.css to match UI design from images
- [ ] Update bug_hunter_script.js with new state management and flow control
- [ ] Test all screen transitions and navigation
- [ ] Verify all existing features (AI, hints, analytics) still work