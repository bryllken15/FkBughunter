# Bug Hunter Game - Testing Guide

## Prerequisites
1. **Supabase Setup**: Run the SQL schema from `supabase-schema.sql` in your Supabase SQL editor
2. **Environment**: Make sure your `.env.local` file is in place with the correct credentials
3. **Local Server**: Run a local server (e.g., `python -m http.server 8000` or `npx serve`)

## Testing Flow

### 1. Database Setup
- Go to your Supabase dashboard
- Navigate to SQL Editor
- Copy and paste the contents of `supabase-schema.sql`
- Execute the SQL to create all tables and policies

### 2. User Registration Flow
1. **Open** `index.html` in your browser
2. **Click** "Sign In" button
3. **Switch** to "SIGN-UP" tab
4. **Fill out** the registration form:
   - Username: `testuser`
   - Email: `test@example.com`
   - Password: `password123`
   - Confirm Password: `password123`
5. **Click** "Sign Up"
6. **Expected**: Success message and redirect to dashboard

### 3. Dashboard Verification
1. **Check** user profile displays correctly
2. **Verify** coins show as 0 initially
3. **Check** leaderboard loads (should be empty initially)
4. **Click** "PLAY NOW!!" button
5. **Expected**: Redirect to bug_hunter.html

### 4. Game Testing - Easy Difficulty
1. **Select** "Easy" difficulty (should be pre-selected)
2. **Click** "Start Game"
3. **Expected**: Game starts with 30-second timer
4. **Try** to solve a bug (or let time run out)
5. **Test** hint system:
   - Click "Get Hint" button
   - **Expected**: AI-generated hint appears
6. **Complete** the game
7. **Expected**: Session data saved, coins earned

### 5. Game Testing - Medium Difficulty
1. **Click** "Play Again?"
2. **Select** "Medium" difficulty
3. **Click** "Start Game"
4. **Expected**: 25-second timer, harder bugs
5. **Test** hint system with different difficulty
6. **Complete** the game

### 6. Game Testing - Hard Difficulty
1. **Click** "Play Again?"
2. **Select** "Hard" difficulty
3. **Click** "Start Game"
4. **Expected**: 20-second timer, complex bugs
5. **Complete** the game

### 7. Analytics Verification
1. **Return** to dashboard
2. **Check** user profile shows updated stats:
   - Coins earned
   - Matches played
   - Wins/losses
3. **Check** leaderboard shows your user
4. **Verify** coins are displayed correctly

### 8. Multiple User Testing
1. **Open** incognito/private browser window
2. **Register** a second user with different email
3. **Play** games with different difficulties
4. **Check** leaderboard shows both users
5. **Verify** analytics are separate per user

## Expected Behaviors

### ✅ Success Indicators
- [ ] User registration works without errors
- [ ] Dashboard loads user data correctly
- [ ] Game starts with selected difficulty
- [ ] AI hints are generated and helpful
- [ ] Session data is saved to database
- [ ] Coins are earned and updated
- [ ] Leaderboard shows correct rankings
- [ ] Analytics track properly

### 🚨 Common Issues & Solutions

#### Issue: "Module not found" errors
**Solution**: Make sure you're running a local server, not opening files directly

#### Issue: Supabase connection errors
**Solution**: Check your Supabase URL and API key in `config.js`

#### Issue: Gemini AI errors
**Solution**: Verify your Gemini API key is correct and has quota

#### Issue: Database permission errors
**Solution**: Ensure RLS policies are set up correctly in Supabase

#### Issue: Game doesn't start
**Solution**: Check browser console for JavaScript errors

## Debug Information

### Console Logs to Watch For
- `"Supabase initialized successfully"`
- `"User is logged in: [user-id]"`
- `"Loaded AI bugs: [number]"`
- `"Session saved successfully"`

### Database Tables to Check
- `users`: Should contain user profiles
- `gameplay_sessions`: Should contain session data
- `bug_attempts`: Should contain individual bug attempts
- `ai_generated_bugs`: Should contain AI-generated content

## Performance Testing
1. **Test** with multiple rapid game sessions
2. **Verify** AI bug generation doesn't slow down the game
3. **Check** database queries are efficient
4. **Monitor** browser performance during gameplay

## Security Testing
1. **Verify** users can only see their own data
2. **Check** leaderboard is publicly readable
3. **Ensure** RLS policies are working
4. **Test** logout functionality

## Mobile Testing
1. **Test** on mobile devices
2. **Verify** responsive design works
3. **Check** touch interactions
4. **Test** game performance on mobile

---

## Quick Test Checklist
- [ ] Database schema created
- [ ] User registration works
- [ ] Login works
- [ ] Dashboard loads
- [ ] Game starts
- [ ] AI hints work
- [ ] Session saves
- [ ] Leaderboard updates
- [ ] Analytics track
- [ ] Mobile responsive
