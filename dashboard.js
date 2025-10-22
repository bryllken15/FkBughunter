// Import Supabase modules
import { auth, db } from './supabase-client.js';

// --- Initialize Supabase (already imported from supabase-client.js) ---
try {

    // --- Get Dashboard Elements ---
    // Header elements
    const headerUsername = document.getElementById('headerUsername');
    const headerUserValue = document.getElementById('headerUserValue'); // Assuming this shows Coins?
    const logoutBtn = document.getElementById('logoutBtn');

    // User card elements
    const cardUsername = document.getElementById('cardUsername');
    // Note: Ensure these IDs match your HTML or remove/comment out if not used
    const accIdElement = document.getElementById('accId');
    const matchInfoElement = document.getElementById('matchInfo');
    const coinInfoElement = document.getElementById('coinInfo');
    const lostInfoElement = document.getElementById('lostInfo');
    const coinstreakInfoElement = document.getElementById('coinstreakInfo'); // Check ID casing in HTML
    const userAvatarImage = document.querySelector('.user-avatar img'); // Check class in HTML

    // Leaderboard elements
    const leaderboardTabsContainer = document.querySelector('.leaderboard-tabs');

    // Game Card elements (Make sure '.play-now-btn' exists in your dashboard.html)
    const playNowButton = document.querySelector('.play-now-btn');


    // --- Function to Fetch and Display User Profile ---
    async function loadUserProfile(uid) {
        if (!uid) { console.error("No UID provided to loadUserProfile"); return; }
        console.log(`Loading profile for UID: ${uid}`);

        try {
            const { data: userData, error } = await db.getUserProfile(uid);
            
            if (error) {
                throw error;
            }

            let username = 'User'; // Default
            let coins = 0; // Default
            let matchesPlayed = 'N/A';
            let wins = 'N/A';
            let lost = 'N/A';
            let winstreak = 'N/A';

            if (userData) {
                console.log("User data from Supabase:", userData);
                username = userData.username || username;
                coins = userData.coins || coins;
                matchesPlayed = userData.matches_played || matchesPlayed;
                wins = userData.wins || wins;
                lost = userData.losses || lost;
                winstreak = userData.win_streak || winstreak;

                // Update User Card elements
                if (cardUsername) cardUsername.textContent = username;
                if (matchInfoElement) matchInfoElement.textContent = matchesPlayed;
                if (document.getElementById('winsInfo')) document.getElementById('winsInfo').textContent = wins;
                if (lostInfoElement) lostInfoElement.textContent = lost;
                if (document.getElementById('WinstreakInfo')) document.getElementById('WinstreakInfo').textContent = winstreak;
            } else {
                console.warn(`No profile document found for UID: ${uid}. Displaying defaults.`);
                if (cardUsername) cardUsername.textContent = username;
                if (matchInfoElement) matchInfoElement.textContent = matchesPlayed;
                if (document.getElementById('winsInfo')) document.getElementById('winsInfo').textContent = wins;
                if (lostInfoElement) lostInfoElement.textContent = lost;
                if (document.getElementById('WinstreakInfo')) document.getElementById('WinstreakInfo').textContent = winstreak;
            }

            // Update Header
            if (headerUsername) headerUsername.textContent = username;
            if (headerUserValue) headerUserValue.textContent = coins;

        } catch (error) {
            console.error("Error fetching user profile from Supabase:", error);
            if (headerUsername) headerUsername.textContent = 'Error';
            if (cardUsername) cardUsername.textContent = 'Error';
            if (matchInfoElement) matchInfoElement.textContent = 'Error';
            if (document.getElementById('winsInfo')) document.getElementById('winsInfo').textContent = 'Error';
            if (lostInfoElement) lostInfoElement.textContent = 'Error';
            if (document.getElementById('WinstreakInfo')) document.getElementById('WinstreakInfo').textContent = 'Error';
        }
    }

    // --- Logout Function ---
    async function handleLogout() {
        try {
            const { error } = await auth.signOut();
            if (error) {
                throw error;
            }
            console.log("User signed out successfully.");
            window.location.href = '/index.html';
        } catch (error) {
            console.error("Sign out error:", error);
            alert("Error signing out. Please try again.");
        }
    }

    // --- Authentication State Observer (for Dashboard Page) ---
    auth.onAuthStateChange((event, session) => {
        console.log('Auth state changed on dashboard.js:', event);
        if (session?.user) {
            // User is signed in, load their profile
            console.log("Dashboard: User is logged in:", session.user.id);
            loadUserProfile(session.user.id);

            // Setup logout button listener
            if (logoutBtn) {
                logoutBtn.removeEventListener('click', handleLogout); // Prevent duplicates
                logoutBtn.addEventListener('click', handleLogout);
            } else {
                console.warn("Logout button (#logoutBtn) not found on dashboard.");
            }

        } else {
            // User is signed out.
            console.warn("Dashboard: User detected as logged out on dashboard page.");
            window.location.href = '/index.html';
        }
    });

    // --- Load Leaderboard Function ---
    async function loadLeaderboard() {
        try {
            const { data: leaderboard, error } = await db.getLeaderboard(10);
            
            if (error) {
                throw error;
            }

            const leaderboardTable = document.querySelector('.leaderboard-table-container tbody');
            if (leaderboardTable && leaderboard) {
                leaderboardTable.innerHTML = '';
                
                leaderboard.forEach((player, index) => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${index + 1}</td>
                        <td>${player.username}</td>
                        <td><i class="fas fa-coins"></i> ${player.coins}</td>
                    `;
                    leaderboardTable.appendChild(row);
                });
            }
        } catch (error) {
            console.error("Error loading leaderboard:", error);
        }
    }

    // --- Load Leaderboard on Page Load ---
    loadLeaderboard();

    // --- Optional: Leaderboard Tab Logic ---
    if (leaderboardTabsContainer) { // Only add if tabs exist
        const leaderboardTabs = leaderboardTabsContainer.querySelectorAll('.tab-btn');
        leaderboardTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                leaderboardTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                console.log(`Switched to leaderboard tab: ${tab.textContent}`);
                loadLeaderboard(); // Reload leaderboard when tab is clicked
            });
        });
         // Activate the first tab by default if needed
        if (leaderboardTabs.length > 0) {
             leaderboardTabs[0].classList.add('active');
        }
    }

    // --- Add Event Listener for Play Now Button --- // *** ADDED / KEPT SIMPLE ***
    if (playNowButton) {
        playNowButton.addEventListener('click', () => {
            console.log("Play Now button clicked. Navigating to Bug Hunter game...");
            // Make sure 'bug_hunter.html' is the correct path/filename for your game
            window.location.href = 'bug_hunter.html';
        });
    } else {
        // Make sure your HTML actually has a button with class="play-now-btn"
        console.warn("Play Now button (.play-now-btn) not found.");
    }
    // --- End of Play Now Button Logic ---


} catch (error) {
    console.error("Error initializing Supabase or dashboard script:", error);
    alert("Error loading dashboard. Please try refreshing.");
}
