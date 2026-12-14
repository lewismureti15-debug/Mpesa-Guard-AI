
export class AFrameController {

    constructor() {

        // =====================================
        // 1. MAIN 3D ELEMENTS
        // =====================================

        this.phone = document.querySelector("#phone");
        this.phoneBody = this.phone?.querySelector("a-box");

        this.phoneMessage = document.querySelector("#phoneMessage");
        this.phoneResult = document.querySelector("#phoneResult");
        this.phoneStatus = document.querySelector("#phoneStatus");

        this.threatCore = document.querySelector("#threatCore");
        this.threatCoreGroup = document.querySelector("#threatCoreGroup");

        this.sceneRisk = document.querySelector("#sceneRisk");

        // =====================================
        // 2. NLP INTELLIGENCE ELEMENTS
        // =====================================

        this.tokenSafe = document.querySelector("#tokenSafe");
        this.tokenSuspicious = document.querySelector("#tokenSuspicious");

        // =====================================
        // 3. THREAT GAUGE ELEMENTS
        // =====================================

        this.riskValue = document.querySelector("#riskValue");
        this.riskRing = document.querySelector("#riskRing");
        this.threatLabel = document.querySelector("#threatLabel");

        // =====================================
        // 4. SECURITY INTELLIGENCE ELEMENTS
        // =====================================

        this.triggeredRules = document.querySelector("#triggeredRules");
        this.senderAnalysis = document.querySelector("#senderAnalysis");

        // =====================================
        // 5. SYSTEM OPERATIONS ELEMENTS
        // =====================================

        this.systemMode = document.querySelector("#systemMode");
        this.analysisStatus = document.querySelector("#analysisStatus");

        // Radar
        this.radarScanner = document.querySelector("#radarScanner");

        // Current analysis information
        this.currentClassification = "SAFE";
        this.currentRisk = 0;

        this.initialize();
    }


    // =========================================
    // 6. INITIALIZE 3D ENVIRONMENT
    // =========================================

    initialize() {

        if (!this.phone || !this.phoneResult ||
            !this.phoneStatus || !this.threatCore) {

            console.error(
                "Required A-Frame dashboard elements could not be found."
            );

            return;
        }

        // Initial smartphone display
        this.setText(this.phoneMessage, "Awaiting incoming SMS...");
        this.setText(this.phoneResult, "AWAITING ANALYSIS");
        this.setText(this.phoneStatus, "SYSTEM READY");

        // Initial intelligence panels
        this.setText(this.riskValue, "0%");
        this.setText(this.threatLabel, "LOW RISK");

        this.setText(this.tokenSafe, "NO TOKENS ANALYSED");
        this.setText(this.tokenSuspicious, "NO THREATS FOUND");

        this.setText(this.triggeredRules, "DETECTION RULES: 0");
        this.setText(this.senderAnalysis, "SENDER: PENDING");

        this.setText(this.systemMode, "MODE: STANDBY");
        this.setText(this.analysisStatus, "NLP: READY");

        // Initialize threat core
        this.animateThreatCore();

        // Initialize radar
        this.animateRadar();

        console.log(
            "MPESA GUARD AI 3D Security Center initialized successfully."
        );
    }


    // =========================================
    // 7. SAFE TEXT UPDATE FUNCTION
    // =========================================

    setText(element, value, color = null) {

        if (!element) return;

        element.setAttribute("value", String(value));

        if (color) {
            element.setAttribute("color", color);
        }
    }


    // =========================================
    // 8. THREAT CORE ANIMATIONS
    // =========================================

    animateThreatCore() {

        if (!this.threatCore) return;

        // Rotate the threat core
        this.threatCore.setAttribute("animation__spin", {

            property: "rotation",
            to: "0 360 0",
            loop: true,
            dur: 12000,
            easing: "linear"

        });

        // Pulse the threat core
        this.threatCore.setAttribute("animation__pulse", {

            property: "scale",
            to: "1.12 1.12 1.12",
            dir: "alternate",
            loop: true,
            dur: 1600,
            easing: "easeInOutSine"

        });

    }


    // =========================================
    // 9. RADAR ANIMATION
    // =========================================

    animateRadar() {

        if (!this.radarScanner) return;

        this.radarScanner.setAttribute("animation", {

            property: "rotation",
            to: "0 360 0",
            loop: true,
            dur: 5000,
            easing: "linear"

        });

    }


    // =========================================
    // 10. UPDATE SMARTPHONE
    // =========================================

    updatePhone(message, classification, riskScore) {

        this.setText(
            this.phoneMessage,
            message || "Message received."
        );

        let color = this.getThreatColor(classification);

        this.setText(
            this.phoneResult,
            classification.replaceAll("_", " "),
            color
        );

        this.setText(
            this.phoneStatus,
            "RISK SCORE: " + riskScore + "%",
            color
        );

        // Change smartphone body glow
        if (this.phoneBody) {

            this.phoneBody.setAttribute("material", {

                emissive: color,
                emissiveIntensity: 0.8,
                metalness: 0.8,
                roughness: 0.2

            });

        }

    }


    // =========================================
    // 11. GET THREAT COLOUR
    // =========================================

    getThreatColor(classification) {

        switch (classification) {

            case "HIGH_RISK":
                return "#ff304f";

            case "SUSPICIOUS":
                return "#ffb020";

            case "NEEDS_REVIEW":
                return "#ffb020";

            case "SAFE":
                return "#00d9a5";

            default:
                return "#00d9a5";

        }

    }


    // =========================================
    // 12. UPDATE THREAT CORE
    // =========================================

    updateThreatCore(classification) {

        if (!this.threatCore) return;

        const color = this.getThreatColor(classification);

        this.threatCore.setAttribute("color", color);

        this.threatCore.setAttribute("material", {

            emissive: color,
            emissiveIntensity: 1.2,
            metalness: 0.7,
            roughness: 0.2

        });

    }


    // =========================================
    // 13. UPDATE THREAT GAUGE
    // =========================================

    updateThreatGauge(classification, riskScore) {

        const score = Math.max(
            0,
            Math.min(100, Number(riskScore) || 0)
        );

        const color = this.getThreatColor(classification);

        this.setText(this.riskValue, score + "%", color);

        this.setText(
            this.threatLabel,
            classification.replaceAll("_", " "),
            color
        );

        if (this.riskRing) {

            this.riskRing.setAttribute("color", color);

            this.riskRing.setAttribute("material", {

                emissive: color,
                emissiveIntensity: 1.3

            });

        }

    }


    // =========================================
    // 14. UPDATE NLP TOKENS
    // =========================================

   
updateTokens(safeTokens, suspiciousTokens) {

    // Display safe words
    if (Array.isArray(safeTokens)) {

        this.setText(
            this.tokenSafe,
            safeTokens.length
                ? safeTokens.join("   ")
                : "NO SAFE TOKENS",
            "#00e5b0"
        );

    }

    // Display suspicious words
    if (Array.isArray(suspiciousTokens)) {

        this.setText(
            this.tokenSuspicious,
            suspiciousTokens.length
                ? suspiciousTokens.join("   ")
                : "NO SUSPICIOUS TOKENS",
            suspiciousTokens.length
                ? "#ff304f"
                : "#00e5b0"
        );

    }

}


    // =========================================
    // 15. UPDATE SECURITY INTELLIGENCE
    // =========================================

    updateIntelligence(sender, rules) {

        this.setText(
            this.senderAnalysis,
            "SENDER: " + (sender || "UNKNOWN"),
            "#8caecb"
        );

        if (Array.isArray(rules)) {

            this.setText(
                this.triggeredRules,
                "DETECTION RULES: " + rules.length,
                rules.length ? "#ff304f" : "#00e5b0"
            );

        } else if (typeof rules === "string") {

            this.setText(
                this.triggeredRules,
                rules,
                "#ff304f"
            );

        }

    }


    // =========================================
    // 16. UPDATE SYSTEM OPERATIONS
    // =========================================

    updateSystem(status = "ANALYSIS COMPLETE") {

        this.setText(
            this.systemMode,
            "MODE: ANALYSIS",
            "#00e5ff"
        );

        this.setText(
            this.analysisStatus,
            "NLP: " + status,
            "#00e5b0"
        );

    }


    // =========================================
    // 17. MAIN ANALYSIS UPDATE
    // =========================================

    update(classification, riskScore, details = {}) {

        if (!this.phone) return;

        const score = Math.max(
            0,
            Math.min(100, Number(riskScore) || 0)
        );

        const message = details.message || "Message received.";

        this.currentClassification = classification;
        this.currentRisk = score;

        // Update smartphone
        this.updatePhone(message, classification, score);

        // Update central threat core
        this.updateThreatCore(classification);

        // Update threat gauge
        this.updateThreatGauge(classification, score);

      
// =====================================
// UPDATE NLP TOKEN INTELLIGENCE
// =====================================

// Get all words extracted by NLP
const allTokens = details.tokens || [];

// Get suspicious words detected by NLP
const suspiciousTokens = details.suspiciousTokens || [];

// Identify safe words by excluding suspicious words
const suspiciousSet = new Set(
    suspiciousTokens.map(token => token.toLowerCase())
);

const safeTokens = allTokens.filter(
    token => !suspiciousSet.has(token.toLowerCase())
);

// Update the 3D token display
this.updateTokens(
    safeTokens,
    suspiciousTokens
);


        // Update sender and detection rules
        this.updateIntelligence(
            details.sender,
            details.triggeredRules
        );

        // Update system operations
        this.updateSystem("COMPLETE");

        // Update legacy risk display if it exists
        if (this.sceneRisk) {

            this.sceneRisk.textContent =
                "Classification: " + classification +
                " | Risk Score: " + score + "%";

        }

        console.log(
            "3D security environment updated:",
            classification,
            score
        );

    }


    // =========================================
    // 18. RESET THE 3D ENVIRONMENT
    // =========================================

    reset() {

        if (!this.phone) return;

        this.currentClassification = "SAFE";
        this.currentRisk = 0;

        // Restore smartphone
        this.setText(this.phoneMessage, "Awaiting incoming SMS...");

        this.setText(this.phoneResult, "AWAITING ANALYSIS", "#ffffff");

        this.setText(this.phoneStatus, "SYSTEM READY", "#00d9a5");

        if (this.phoneBody) {

            this.phoneBody.setAttribute("material", {

                emissive: "#00d9a5",
                emissiveIntensity: 0.25

            });

        }

        // Restore threat core
        this.updateThreatCore("SAFE");

        // Reset gauge
        this.updateThreatGauge("SAFE", 0);

        // Reset intelligence
        this.setText(this.tokenSafe, "NO TOKENS ANALYSED", "#00e5b0");

        this.setText(
            this.tokenSuspicious,
            "NO THREATS FOUND",
            "#00e5b0"
        );

        this.setText(this.triggeredRules, "DETECTION RULES: 0");

        this.setText(this.senderAnalysis, "SENDER: PENDING");

        // Reset operations
        this.setText(this.systemMode, "MODE: STANDBY");

        this.setText(this.analysisStatus, "NLP: READY");

        // Reset optional legacy display
        if (this.sceneRisk) {

            this.sceneRisk.textContent =
                "Security environment awaiting message analysis.";

        }

        console.log("3D security environment reset.");

    }

}
