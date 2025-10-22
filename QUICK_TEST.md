# 🚀 Quick Test Checklist

## Step 1: Setup (5 minutes)
1. **Start Local Server:**
   ```bash
   # Option 1: Python (recommended)
   python -m http.server 8000
   
   # Option 2: Node.js
   npx serve
   
   # Option 3: PHP
   php -S localhost:8000
   
   # Option 4: Use provided scripts
   # Windows: Double-click start-server.bat
   # PowerShell: .\start-server.ps1
   ```

2. **Open Test Page:**
   - Go to `http://localhost:8000/test-setup.html` (NOT file://)
   - Click all test buttons
   - Verify all tests show ✅ green
   - **IMPORTANT:** If you see "Failed to fetch" errors, you're opening files directly instead of using the server!

## Step 2: Database Setup (2 minutes)
1. **Go to Supabase Dashboard**
2. **Navigate to SQL Editor**
3. **Copy & Paste** contents of `supabase-schema.sql`
4. **Click "Run"** to execute
5. **Verify** tables are created in "Table Editor"

## Step 3: User Registration Test (3 minutes)
1. **Open** `http://localhost:8000/index.html`
2. **Click** "Sign In" button
3. **Switch** to "SIGN-UP" tab
4. **Fill form:**
   - Username: `testuser123`
   - Email: `test@example.com`
   - Password: `password123`
5. **Click** "Sign Up"
6. **Expected:** Success message + redirect to dashboard

## Step 4: Dashboard Test (2 minutes)
1. **Verify** user profile shows:
   - Username: `testuser123`
   - Coins: `0`
   - Stats: `N/A` (first time user)
2. **Check** leaderboard loads (empty initially)
3. **Click** "PLAY NOW!!" button
4. **Expected:** Redirect to game

## Step 5: Game Test - Easy (5 minutes)
1. **Select** "Easy" difficulty
2. **Click** "Start Game"
3. **Expected:** 30-second timer starts
4. **Test Hint System:**
   - Click "Get Hint" button
   - **Expected:** AI hint appears
5. **Try to solve** or let time run out
6. **Expected:** Game over screen + coins earned

## Step 6: Game Test - Medium (3 minutes)
1. **Click** "Play Again?"
2. **Select** "Medium" difficulty
3. **Click** "Start Game"
4. **Expected:** 25-second timer
5. **Complete** the game

## Step 7: Game Test - Hard (3 minutes)
1. **Click** "Play Again?"
2. **Select** "Hard" difficulty
3. **Click** "Start Game"
4. **Expected:** 20-second timer
5. **Complete** the game

## Step 8: Analytics Verification (2 minutes)
1. **Return** to dashboard
2. **Check** user stats updated:
   - Coins earned
   - Matches played
   - Wins/losses
3. **Check** leaderboard shows your user
4. **Verify** coins display correctly

## Step 9: Multiple User Test (5 minutes)
1. **Open** incognito browser
2. **Register** second user:
   - Username: `testuser456`
   - Email: `test2@example.com`
   - Password: `password123`
3. **Play** games with different difficulties
4. **Check** leaderboard shows both users
5. **Verify** separate analytics

## 🎯 Success Criteria
- [ ] All configuration tests pass
- [ ] User registration works
- [ ] Dashboard loads correctly
- [ ] Game starts with all difficulties
- [ ] AI hints are generated
- [ ] Session data saves
- [ ] Coins are earned and updated
- [ ] Leaderboard shows rankings
- [ ] Analytics track properly
- [ ] Multiple users work independently

## 🚨 Troubleshooting

### "Failed to fetch dynamically imported module" errors
- **Problem:** You're opening files directly (file:// protocol)
- **Solution:** Use a local server! Run `python -m http.server 8000` and go to `http://localhost:8000`

### "Module not found" errors
- **Solution:** Make sure you're using a local server, not opening files directly

### Supabase connection errors
- **Check:** Your Supabase URL and API key in `config.js`
- **Verify:** Database schema is created

### Gemini AI errors
- **Check:** Your Gemini API key is correct
- **Verify:** API has quota available

### Game doesn't start
- **Check:** Browser console for JavaScript errors
- **Verify:** All HTML elements exist

### Database permission errors
- **Check:** RLS policies are set up correctly
- **Verify:** User authentication is working

### Server won't start
- **Python not found:** Install Python or use `npx serve`
- **Port 8000 in use:** Try `python -m http.server 8001`
- **Permission denied:** Run as administrator or use different port

## 📊 Expected Results
- **Registration:** Smooth signup process
- **Gameplay:** AI-generated bugs with hints
- **Analytics:** Detailed session tracking
- **Leaderboard:** Real-time rankings
- **Performance:** Smooth 60fps gameplay
- **Mobile:** Responsive design works

## 🎉 You're Done!
If all tests pass, your Bug Hunter game is fully functional with:
- ✅ Supabase authentication
- ✅ Gemini AI integration
- ✅ Dynamic bug generation
- ✅ Analytics tracking
- ✅ Leaderboard system
- ✅ Multi-difficulty gameplay
- ✅ Mobile responsiveness

**Total Testing Time: ~25 minutes**
