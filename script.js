document.addEventListener("DOMContentLoaded", () => {
    // Check if an explicitly saved active session state exists
    if (localStorage.getItem("game_active_session") === "true") {
        const resumeBtn = document.getElementById("btn-resume");
        resumeBtn.classList.remove("disabled");
        resumeBtn.disabled = false;
    }

    const panels = {
        main: document.getElementById("main-panel"),
        player: document.getElementById("player-panel"),
        settings: document.getElementById("settings-panel"),
        howto: document.getElementById("howto-panel")
    };

    function showPanel(key) {
        Object.values(panels).forEach(p => p.classList.add("hidden"));
        panels[key].classList.remove("hidden");
    }

    document.getElementById("btn-start").addEventListener("click", () => {
        // Wipe old runtime data structures completely to kill the instant game over bug
        localStorage.removeItem("mt_save_state");
        localStorage.setItem("game_active_session", "false");
        window.location.href = "game.html";
    });

    document.getElementById("btn-resume").addEventListener("click", () => {
        window.location.href = "game.html?resume=true";
    });

    document.getElementById("btn-player").addEventListener("click", () => showPanel("player"));
    document.getElementById("btn-settings").addEventListener("click", () => showPanel("settings"));
    document.getElementById("btn-howto").addEventListener("click", () => showPanel("howto"));

    document.getElementById("btn-exit").addEventListener("click", () => {
        if (confirm("Are you sure you want to exit MT Typing Reloaded?")) {
            window.close();
            alert("Game closed. You can now close this browser window tab.");
        }
    });

    document.querySelectorAll(".btn-back").forEach(btn => {
        btn.addEventListener("click", () => {
            localStorage.setItem("setting_font", document.getElementById("setting-font").value);
            showPanel("main");
        });
    });

    const cards = document.querySelectorAll(".char-card");
    cards.forEach(card => {
        card.addEventListener("click", () => {
            cards.forEach(c => c.classList.remove("active"));
            card.classList.add("active");
            localStorage.setItem("selected_char", card.getAttribute("data-char"));
        });
    });

    document.getElementById("setting-font").value = localStorage.getItem("setting_font") || "system-ui";
});