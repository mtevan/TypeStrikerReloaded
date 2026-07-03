# TypeStrikerReloaded

[![Play Game](https://img.shields.io/badge/PLAY-LIVE%20DEMO-cyan?style=for-the-badge&logo=vercel)](https://typestriker.vercel.app)
[![GitHub license](https://img.shields.io/github/license/mtevan/TypeStrikerReloaded?style=for-the-badge&color=blue)](LICENSE)

**TypeStrikerReloaded** is a high-octane, neon-cyberpunk survival typing game built entirely in vanilla JavaScript, HTML5, and CSS3. Defend your matrix grid from incoming corrupted data vectors, manage dangerous boss timers, and unlock distinct character abilities to maximize your Words Per Minute (WPM).

<p align="center">
  <img src="Images/start.png" alt="TypeStriker Main Screen" width="550">
</p>

---

## 🕹️ Live Deployment
Defend the grid directly in your browser:  
🔗 **[typestriker.vercel.app](https://typestriker.vercel.app)**

---

## 🚀 Key Features

* **Dynamic Lane Mechanics:** Avoid tracking collision overlaps with explicit safety horizontal lane logic.
* **Smart Targeting System:** Lock into an invader by typing its first letter. 
* **The Backspace Escape Hatch:** Stuck on a word or targeted the wrong row? Press `Backspace` to drop your lock instantly and switch targets.
* **6 Unique Playable Heroes:** Select specialized classes equipped with individual ultimate skills (Cooldown: 15s) triggered via the `Spacebar`.
* **Adaptive Velocity System:** The spawn rates and text speeds automatically scale dynamically as you clear waves and build your score.
* **Fully Responsive Controls:** Designed with mobile proxy input listeners to dynamically bridge touch events with native virtual keyboards.

<p align="center">
  <img src="Images/hero%20choose.png" alt="Hero Selection Screen" width="45%">
  <img src="Images/ingame.png" alt="In-game Arena" width="45%">
</p>

---

## 🛠️ Tactical Guide (How to Play)

1. **Targeting:** Type the first letter of any incoming threat word to lock onto that specific invader.
2. **Execution:** Finish typing the remaining highlighted word string to destroy the invader before it crosses your threshold line.
3. **Switching Targets:** If you type the wrong letter or want to quickly pivot to a closer threat, tap **`Backspace`** to clear the current target line lock.
4. **Ultimate Skills:** Tap **`Spacebar`** (Desktop) or press the glowing neon **Skill Button** (Mobile) to unleash your hero's unique operational ability.

<p align="center">
  <img src="Images/how%20to%20play.png" alt="How to Play Screen" width="400">
</p>

---

## 👥 Character Roster & Special Abilities

| Hero | Sprite | Operational Ultimate Skill |
| :--- | :---: | :--- |
| **CYPHER** | 🤖 | **BURST:** Instantly obliterates the closest active vector target on the grid. |
| **VORTEX** | 🚀 | **STASIS:** Warps time, slowing down all enemy movement by 60% for 5 seconds. |
| **ALPHA** | 🐺 | **SABOTAGE:** Freezes all active Boss countdown explosion timers for 7 seconds. |
| **PHANTOM**| 👻 | **SHIELD:** Re-charges your structural grid shield integrity by 35% instantly. |
| **VIPER** | 🐍 | **DECAY:** Releases code-rot, cutting the length of all current screen words in half. |
| **APEX** | 🦚 | **OVERLOAD:** Artificially pumps real-time performance calculation weights by 15 WPM. |

<p align="center">
  <img src="Images/ingame%20word%20coming.png" alt="Data Streams Incoming" width="450">
</p>

---

## 📂 Project Structure

As configured in the system repository layouts:

```bash
TypeStrikerReloaded/
├── Images/                     # Visual Documentation Assets
│   ├── gameover.png
│   ├── hero choose.png
│   ├── how to play.png
│   ├── ingame word coming.png
│   ├── ingame.png
│   └── start.png
├── game.css                    # Arena rendering matrices
├── game.html                   # Game loop engine canvas viewport
├── game.js                     # Core operational physics, calculations, & input routing
├── index.html                  # Core system landing control dashboard
├── script.js                   # State machine routing for primary layouts
└── styles.css                  # Typography, neon animations, and root layouts
