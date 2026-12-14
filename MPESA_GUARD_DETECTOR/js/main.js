
import { NLPEngine } from "./NLPEngine.js";
import { InferenceEngine } from "./InferenceEngine.js";
import { AFrameController } from "./AFrameController.js";
import { TestEngine } from "./TestEngine.js";

// Dashboard elements
const smsInput = document.querySelector("#smsInput");
const senderInput = document.querySelector("#sender");

const systemStatus = document.getElementById("systemStatus");
const systemStatusText = document.getElementById("systemStatusText");

const analyzeBtn = document.querySelector("#analyzeBtn");
const sampleBtn = document.querySelector("#sampleBtn");
const resetBtn = document.querySelector("#resetBtn");

// PREDEFINED TEST MESSAGE SELECTOR
const testMessageSelect =
    document.getElementById("testMessageSelect");

const expectedClassification =
    document.getElementById("expectedClassification");

// LIVE MONITOR ELEMENTS
const monitorCount = document.getElementById("monitorCount");
const monitorHighRisk = document.getElementById("monitorHighRisk");
const monitorSuspicious = document.getElementById("monitorSuspicious");
const monitorFeed = document.getElementById("monitorFeed");
const clearMonitorBtn = document.getElementById("clearMonitorBtn");


// Advanced Threat Centre selectors
const advancedTotal = document.getElementById("advancedTotal");
const advancedHighRisk = document.getElementById("advancedHighRisk");
const advancedSuspicious = document.getElementById("advancedSuspicious");
const advancedSafe = document.getElementById("advancedSafe");

const highRiskPercentage = document.getElementById("highRiskPercentage");
const suspiciousPercentage = document.getElementById("suspiciousPercentage");
const safePercentage = document.getElementById("safePercentage");

const highRiskBar = document.getElementById("highRiskBar");
const suspiciousBar = document.getElementById("suspiciousBar");
const safeBar = document.getElementById("safeBar");

const threatSearch = document.getElementById("threatSearch");
const threatFilter = document.getElementById("threatFilter");
const investigationFeed = document.getElementById("investigationFeed");

const threatDetails = document.getElementById("threatDetails");
const threatDetailsContent = document.getElementById("threatDetailsContent");
const closeThreatDetails = document.getElementById("closeThreatDetails");

const runTestsBtn = document.getElementById("runTestsBtn");
const testSummary = document.getElementById("testSummary");
const testResults = document.getElementById("testResults");

const statusMessage = document.querySelector("#statusMessage");

const riskLevel = document.querySelector("#riskLevel");
const riskScore = document.querySelector("#riskScore");
const riskBar = document.querySelector("#riskBar");

const indicatorCount = document.querySelector("#indicatorCount");
const ruleCount = document.querySelector("#ruleCount");
const recommendationText = document.querySelector("#recommendationText");

// Application engines
let nlp = null;
let inference = null;
let visualizer = null;
let testMessages = [];
let testEngine;
let selectedTestMessage = null;

// LIVE MONITOR STATISTICS
let monitorStats = {
    total: 0,
    highRisk: 0,
    suspicious: 0
};
// PERSISTENT THREAT HISTORY
let monitorHistory = [];

function updateSystemStatus(status) {

    if (!systemStatus || !systemStatusText) return;

    systemStatusText.textContent = status;

    const dot = systemStatus.querySelector(".status-dot");

    if (status === "SYSTEM ACTIVE") {
        systemStatus.style.color = "#00d9a5";
        systemStatus.style.borderColor = "#00d9a5";
        dot.style.background = "#00d9a5";

    } else if (status === "ANALYSIS IN PROGRESS") {
        systemStatus.style.color = "#ffc857";
        systemStatus.style.borderColor = "#ffc857";
        dot.style.background = "#ffc857";

    } else {
        systemStatus.style.color = "#ff5364";
        systemStatus.style.borderColor = "#ff5364";
        dot.style.background = "#ff5364";
    }
}

const MONITOR_STORAGE_KEY = "mpesaGuardThreatHistory";
// Create a section for activated rules
function createRuleDisplay() {

    const resultPanel = document.querySelector(".result-panel");
    const recommendation = document.querySelector(".recommendation");

    if (!resultPanel || !recommendation) return;

    if (document.querySelector("#activatedRules")) return;

    const section = document.createElement("div");

    section.id = "activatedRules";
    section.className = "recommendation";
    section.style.marginTop = "15px";

    section.innerHTML = `
        <h4>Activated Knowledge Base Rules</h4>
        <ul id="ruleList"></ul>
    `;

    resultPanel.insertBefore(section, recommendation);
}

// Update the displayed rules
function displayRules(rules) {

    const ruleList = document.querySelector("#ruleList");

    if (!ruleList) return;

    ruleList.innerHTML = "";

    if (rules.length === 0) {

        const item = document.createElement("li");
        item.textContent = "No configured rules were activated.";
        ruleList.appendChild(item);

        return;
    }

    rules.forEach(rule => {

        const item = document.createElement("li");

        item.style.margin = "8px 0";
        item.style.fontSize = "12px";

        item.textContent =
            `${rule.id} - ${rule.name} (CF: ${rule.certaintyFactor})`;

        ruleList.appendChild(item);
    });
}


// Update dashboard with professional analysis results
function displayResults(analysis, result) {
    updateSystemStatus("SYSTEM ACTIVE");
    // Display classification
    riskLevel.textContent = result.classification.replace("_", " ");

    // Display risk score
    riskScore.textContent = result.riskScore + "%";
    riskBar.style.width = result.riskScore + "%";

    // Display analysis statistics
    indicatorCount.textContent = analysis.suspiciousIndicators;
    ruleCount.textContent = result.activatedRuleCount;

    // Display recommendation
    recommendationText.textContent = result.recommendation;

    // Classification colours and explanations
    let riskColor;
    let riskExplanation;

    if (result.classification === "HIGH_RISK") {

        riskColor = "#ff5364";
        riskExplanation =
            "Dangerous message detected. Do not click links, share your PIN, or send money.";

    } else if (result.classification === "SUSPICIOUS") {

        riskColor = "#ffc857";
        riskExplanation =
            "This message contains suspicious indicators. Verify it through official M-Pesa channels.";

    } else {

        riskColor = "#00d9a5";
        riskExplanation =
            "No major phishing indicators were detected. Always remain alert.";

    }

    riskLevel.style.color = riskColor;
    riskBar.style.background = riskColor;

    // Display risk explanation
    let explanationElement =
        document.getElementById("riskExplanation");

    if (!explanationElement) {

        explanationElement = document.createElement("p");
        explanationElement.id = "riskExplanation";

        riskLevel.parentElement.appendChild(
            explanationElement
        );
    }

    explanationElement.textContent = riskExplanation;
    explanationElement.style.color = riskColor;
    explanationElement.style.fontWeight = "600";
    explanationElement.style.marginTop = "10px";

    // Display activated detection rules
    displayRules(result.activatedRules);

  
// Update the advanced 3D Security Operations Center

visualizer.update(
    result.classification,
    result.riskScore,
    {
        // Original SMS displayed on the 3D smartphone
        message: analysis.originalMessage || smsInput.value,

        // Sender information
        sender: analysis.sender || senderInput.value || "Unknown",

  

        // Individual words extracted by the NLP engine
        tokens: analysis.tokens || [],

        // Suspicious phrase categories detected by NLP
        features: analysis.features || {},

        // Exact suspicious phrases detected by NLP
matchedPhrases: analysis.matchedPhrases || [],

// Individual suspicious words
suspiciousTokens: analysis.suspiciousTokens || [],

        // Additional information extracted from the SMS
        phoneNumbers: analysis.phoneNumbers || [],
        transactionCodes: analysis.transactionCodes || [],
        links: analysis.links || [],

        // Rules activated by the inference engine
        triggeredRules: result.activatedRules || [],

        // Analysis status
        status: "ANALYSIS COMPLETE"
    }
);


}

// Analyse the entered message
function analyzeMessage() {

    const message = smsInput.value.trim();
    const sender = senderInput.value.trim();

    if (!message) {

        statusMessage.textContent =
            "Please enter an SMS message first.";

        smsInput.focus();

        return;
    }

    try {

        statusMessage.textContent =
            "Analysing message...";

            updateSystemStatus("ANALYSIS IN PROGRESS");    
const analysis = nlp.analyze(message, sender);

const result = inference.analyze(
    analysis.features
);
// Compare expected and actual classification
if (selectedTestMessage) {

    const expected =
        selectedTestMessage.expectedClassification;

    const actual = result.classification;

    const passed = expected === actual;

    expectedClassification.textContent =
        `Expected: ${expected} | Actual: ${actual} | ` +
        `Evaluation: ${passed ? "PASS" : "FAIL"}`;

    expectedClassification.style.color =
        passed ? "#00d9a5" : "#ff5364";
}

// RECORD THIS ANALYSIS IN THE LIVE MONITOR
addMonitorEntry(analysis, result);


        displayResults(analysis, result);

        statusMessage.textContent =
            "Analysis completed successfully.";

        console.log("NLP Analysis:", analysis);
        console.log("Inference Results:", result);

    } catch (error) {
        updateSystemStatus("SYSTEM ERROR");

        console.error("Analysis error:", error);

        statusMessage.textContent =
            "Analysis failed: " + error.message;
    }
}

// ==========================================
// PREDEFINED TEST MESSAGE DROPDOWN
// ==========================================

function populateTestMessageDropdown() {

    if (!testMessageSelect) return;

    testMessageSelect.innerHTML =
        '<option value="">-- Choose a test message --</option>';

    testMessages.forEach(sample => {

        const option = document.createElement("option");

        option.value = sample.id;

        option.textContent =
            `${sample.id} - ${sample.category}`;

        testMessageSelect.appendChild(option);

    });
}


// Load selected test message into scanner
function selectTestMessage() {

    const selectedId = testMessageSelect.value;

    selectedTestMessage = testMessages.find(
        sample => sample.id === selectedId
    );

    if (!selectedTestMessage) {

        expectedClassification.textContent =
            "Select a test message to view its expected classification.";

        return;
    }

    senderInput.value = selectedTestMessage.sender;
    smsInput.value = selectedTestMessage.message;

    expectedClassification.textContent =
        `Test ID: ${selectedTestMessage.id} | ` +
        `Category: ${selectedTestMessage.category} | ` +
        `Expected Classification: ${selectedTestMessage.expectedClassification}`;

    statusMessage.textContent =
        `${selectedTestMessage.id} loaded. Click Analyse Message to test it.`;

}

// Load a sample SMS message
function loadSample() {

    if (testMessages.length === 0) {

        statusMessage.textContent =
            "No sample messages are available.";

        return;
    }

    const sample = testMessages[0];

    senderInput.value = sample.sender;
    smsInput.value = sample.message;

    statusMessage.textContent =
        `Loaded sample ${sample.id}. Click Analyse Message to test it.`;
}

// Reset the dashboard
function resetApplication() {

    smsInput.value = "";
    senderInput.value = "";

    selectedTestMessage = null;

testMessageSelect.value = "";

expectedClassification.textContent =
    "Select a test message to view its expected classification.";

expectedClassification.style.color = "#d5e5f2";

    riskLevel.textContent = "NOT ANALYSED";
    riskLevel.style.color = "#ffc857";

    riskScore.textContent = "0%";

    riskBar.style.width = "0%";
    riskBar.style.background = "#00d9a5";

    indicatorCount.textContent = "0";
    ruleCount.textContent = "0";

    recommendationText.textContent =
        "Submit a message to receive a security recommendation.";

    displayRules([]);

    if (visualizer) {
        visualizer.reset();
    }

    statusMessage.textContent =
        "Dashboard reset. Ready for a new message.";
}

// Load system data and initialize application
async function initializeApplication() {

    try {

        statusMessage.textContent =
            "Loading security intelligence data...";

        const [
            lexiconResponse,
            knowledgeBaseResponse,
            testMessagesResponse
        ] = await Promise.all([

            fetch("./data/lexicon.json"),

            fetch("./data/kb.json"),

            fetch("./data/test_messages.json")
        ]);

        if (
            !lexiconResponse.ok ||
            !knowledgeBaseResponse.ok ||
            !testMessagesResponse.ok
        ) {

            throw new Error(
                "Could not load one or more JSON files. Check the data folder."
            );
        }

        const lexicon = await lexiconResponse.json();

        const knowledgeBase =
            await knowledgeBaseResponse.json();

        const testData =
            await testMessagesResponse.json();

        // Initialize all system components
        nlp = new NLPEngine(lexicon);

        inference = new InferenceEngine(knowledgeBase);

        visualizer = new AFrameController();

        testMessages = testData.testMessages;
        testEngine = new TestEngine();

        // Populate predefined test message dropdown
populateTestMessageDropdown();

        createRuleDisplay();

        // Activate buttons
        analyzeBtn.disabled = false;
        sampleBtn.disabled = false;

        statusMessage.textContent =
            "MPESA GUARD AI initialized successfully. Ready for analysis.";

        console.log("MPESA GUARD AI is ready.");
        console.log("Knowledge base rules:", knowledgeBase.rules.length);
        console.log("Test messages:", testMessages.length);

    } catch (error) {

        console.error("Initialization error:", error);

        statusMessage.textContent =
            "Initialization failed: " + error.message;

    }
}

// Connect dashboard buttons
analyzeBtn.addEventListener("click", analyzeMessage);

// PREDEFINED TEST MESSAGE EVENT
testMessageSelect.addEventListener(
    "change",
    selectTestMessage
);

sampleBtn.addEventListener("click", loadSample);

resetBtn.addEventListener("click", resetApplication);



function runAutomatedTests() {

    if (!testEngine || !testMessages || !nlp || !inference) {
        testSummary.innerHTML =
            "<p>System is not ready. Please wait for initialization.</p>";
        return;
    }

    const report = testEngine.run(
        testMessages,
        nlp,
        inference
    );

    testSummary.innerHTML = `
        <div class="test-metrics">
            <p><strong>Total Tests:</strong> ${report.total}</p>
            <p><strong>Correct:</strong> ${report.correct}</p>
            <p><strong>Incorrect:</strong> ${report.incorrect}</p>
            <p><strong>Accuracy:</strong> ${report.accuracy}%</p>
            <p><strong>Precision:</strong> ${report.precision}%</p>
            <p><strong>Recall:</strong> ${report.recall}%</p>
        </div>

        <h3>Confusion Matrix</h3>
        <p>True Positives: ${report.TP}</p>
        <p>False Positives: ${report.FP}</p>
        <p>True Negatives: ${report.TN}</p>
        <p>False Negatives: ${report.FN}</p>
    `;

    testResults.innerHTML = `
        <h3>Individual Test Results</h3>

        <table class="test-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Actual</th>
                    <th>Predicted</th>
                    <th>Result</th>
                </tr>
            </thead>

            <tbody>
                ${report.results.map(item => `
                    <tr>
                        <td>${item.id}</td>
                        <td>${item.actual}</td>
                        <td>${item.predicted}</td>
                        <td>${item.correct ? "PASS" : "FAIL"}</td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;

    console.log("MPESA GUARD AI Test Report:", report);
}

runTestsBtn.addEventListener("click", runAutomatedTests);


// ==========================================
// LIVE THREAT MONITOR FUNCTION
// ==========================================


// ==========================================
// SAVE THREAT HISTORY
// ==========================================

function saveMonitorHistory() {

    try {

        localStorage.setItem(
            MONITOR_STORAGE_KEY,
            JSON.stringify(monitorHistory)
        );

    } catch (error) {

        console.error("Could not save threat history:", error);

        statusMessage.textContent =
            "Warning: Threat history could not be saved.";

    }
}


// ==========================================
// UPDATE MONITOR STATISTICS
// ==========================================

function updateMonitorStatistics() {

    monitorStats.total = monitorHistory.length;

    monitorStats.highRisk = monitorHistory.filter(
        item => item.classification === "HIGH_RISK"
    ).length;

    monitorStats.suspicious = monitorHistory.filter(
        item => item.classification === "SUSPICIOUS"
    ).length;

    monitorCount.textContent = monitorStats.total;
    monitorHighRisk.textContent = monitorStats.highRisk;
    monitorSuspicious.textContent = monitorStats.suspicious;
}

// Calculate Advanced Threat Centre statistics
function updateAdvancedThreatStatistics() {

    const total = monitorHistory.length;

    const highRisk = monitorHistory.filter(
        record => record.classification === "HIGH_RISK"
    ).length;

    const suspicious = monitorHistory.filter(
        record => record.classification === "SUSPICIOUS"
    ).length;

    const safe = monitorHistory.filter(
        record => record.classification === "SAFE"
    ).length;

    // Update statistics cards
    if (advancedTotal) advancedTotal.textContent = total;
    if (advancedHighRisk) advancedHighRisk.textContent = highRisk;
    if (advancedSuspicious) advancedSuspicious.textContent = suspicious;
    if (advancedSafe) advancedSafe.textContent = safe;

    // Calculate percentages safely
    const percentage = (value) => {
        return total === 0 ? 0 : Math.round((value / total) * 100);
    };

    const highPercent = percentage(highRisk);
    const suspiciousPercent = percentage(suspicious);
    const safePercent = percentage(safe);

    // Update percentage labels
    if (highRiskPercentage) highRiskPercentage.textContent = highPercent + "%";
    if (suspiciousPercentage) suspiciousPercentage.textContent = suspiciousPercent + "%";
    if (safePercentage) safePercentage.textContent = safePercent + "%";

    // Update distribution bars
    if (highRiskBar) highRiskBar.style.width = highPercent + "%";
    if (suspiciousBar) suspiciousBar.style.width = suspiciousPercent + "%";
    if (safeBar) safeBar.style.width = safePercent + "%";
}


// Advanced Threat Investigation Feed
function renderInvestigationFeed() {

    if (!investigationFeed) return;

    const searchTerm = threatSearch
        ? threatSearch.value.toLowerCase().trim()
        : "";

    const selectedFilter = threatFilter
        ? threatFilter.value
        : "ALL";

    // Filter saved threat records
    const filteredRecords = monitorHistory.filter(record => {

        const message = (record.message || "").toLowerCase();
        const sender = (record.sender || "").toLowerCase();

        const matchesSearch =
            message.includes(searchTerm) ||
            sender.includes(searchTerm);

        const matchesFilter =
            selectedFilter === "ALL" ||
            record.classification === selectedFilter;

        return matchesSearch && matchesFilter;
    });

    // Clear previous results
    investigationFeed.innerHTML = "";

    if (filteredRecords.length === 0) {
        investigationFeed.textContent =
            "No matching messages found.";
        return;
    }

    filteredRecords.forEach(record => {

        const entry = document.createElement("div");
        entry.className = "investigation-entry";

        // Allow users to open detailed investigation
entry.style.cursor = "pointer";
entry.title = "Click to investigate this message";

entry.addEventListener("click", () => {
    showThreatDetails(record);
});

        if (record.classification === "HIGH_RISK") {
            entry.classList.add("high-risk-entry");
        
        } else if (record.classification === "SUSPICIOUS") {
            entry.classList.add("suspicious-entry");
        
        } else if (record.classification === "SAFE") {
            entry.classList.add("safe-entry");
        }

        const heading = document.createElement("h4");
        heading.textContent =
            (record.classification || "UNKNOWN").replace("_", " ");

        const sender = document.createElement("p");
        sender.textContent =
            "Sender: " + (record.sender || "Unknown");

        const score = document.createElement("p");
        score.textContent =
            "Risk Score: " + (record.riskScore ?? "N/A") + "%";

        const message = document.createElement("p");
        message.textContent =
            "Message: " + (record.message || "Unavailable");

        const rules = document.createElement("p");
        rules.textContent =
            "Activated Rules: " +
            (Array.isArray(record.rules) && record.rules.length
                ? record.rules.join(", ")
                : "None recorded");

        const time = document.createElement("p");
        time.textContent =
            "Analyzed: " + (record.timestamp || "Unknown");

        entry.append(
            heading,
            sender,
            score,
            message,
            rules,
            time
        );

        investigationFeed.appendChild(entry);

    });
}

// Display detailed threat investigation
function showThreatDetails(record) {

    if (!threatDetails || !threatDetailsContent) return;

    let recommendation;

    if (record.classification === "HIGH_RISK") {
        recommendation =
            "Do not click suspicious links, share your PIN, or send money. Verify through official M-Pesa channels.";

    } else if (record.classification === "SUSPICIOUS") {
        recommendation =
            "Exercise caution. Verify the message independently before taking action.";

    } else {
        recommendation =
            "No major phishing indicators were detected. Continue practicing safe messaging habits.";
    }

    threatDetailsContent.innerHTML = "";

    const details = [
        ["Classification", (record.classification || "UNKNOWN").replace("_", " ")],
        ["Sender", record.sender || "Unknown"],
        ["Risk Score", (record.riskScore ?? "N/A") + "%"],
        ["Full Message", record.message || "Unavailable"],
        ["Activated Rules", Array.isArray(record.rules) && record.rules.length
            ? record.rules.join(", ")
            : "None recorded"],
        ["Date Analyzed", record.timestamp || "Unknown"],
        ["Safety Recommendation", recommendation]
    ];

    details.forEach(([label, value]) => {

        const paragraph = document.createElement("p");
        const strong = document.createElement("strong");

        strong.textContent = label + ": ";

        paragraph.appendChild(strong);
        paragraph.appendChild(document.createTextNode(String(value)));

        threatDetailsContent.appendChild(paragraph);
    });

    threatDetails.hidden = false;

    threatDetails.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}



// ==========================================
// DISPLAY ONE HISTORY RECORD
// ==========================================

function displayMonitorEntry(record) {

    const entry = document.createElement("div");

    entry.className = "monitor-entry";

    if (record.classification === "HIGH_RISK") {
        entry.classList.add("high-risk");
    } else if (record.classification === "SUSPICIOUS") {
        entry.classList.add("suspicious");
    }

    const heading = document.createElement("h4");
    heading.textContent = record.classification;

    const sender = document.createElement("p");
    sender.textContent = "Sender: " + record.sender;

    const score = document.createElement("p");
    score.textContent = "Risk score: " + record.riskScore + "%";

    const message = document.createElement("p");
    message.textContent = "Message: " + record.message;

    const rules = document.createElement("p");
    rules.textContent = "Activated rules: " +
        (record.rules.join(", ") || "None");

    const time = document.createElement("p");
    time.className = "monitor-time";
    time.textContent = record.timestamp;

    entry.append(
        heading,
        sender,
        score,
        message,
        rules,
        time
    );

    monitorFeed.appendChild(entry);
}


// ==========================================
// DISPLAY SAVED HISTORY
// ==========================================

function renderMonitorHistory() {

    monitorFeed.innerHTML = "";

    if (monitorHistory.length === 0) {

        monitorFeed.innerHTML =
            "<p>No activity recorded yet. Analyze an SMS to begin monitoring.</p>";

    } else {

        monitorHistory.forEach(record => {
            displayMonitorEntry(record);
        });

    }

    updateMonitorStatistics();
    updateAdvancedThreatStatistics();
    renderInvestigationFeed();
}


// ==========================================
// LOAD SAVED HISTORY
// ==========================================

function loadMonitorHistory() {

    try {

        const savedHistory = localStorage.getItem(
            MONITOR_STORAGE_KEY
        );

        if (savedHistory) {

            const parsedHistory = JSON.parse(savedHistory);

            if (Array.isArray(parsedHistory)) {

                monitorHistory = parsedHistory
                    .filter(item =>
                        item &&
                        typeof item.message === "string" &&
                        typeof item.classification === "string"
                    )
                    .slice(0, 100);

            }

        }

    } catch (error) {

        console.error("Could not load threat history:", error);

        monitorHistory = [];

    }

    renderMonitorHistory();
}


// ==========================================
// ADD NEW THREAT RECORD
// ==========================================

function addMonitorEntry(analysis, result) {

    const record = {

        classification: result.classification,

        sender: analysis.sender || "Unknown",

        riskScore: result.riskScore,

        message: analysis.originalMessage,

        rules: result.activatedRules.map(rule => rule.id),

        timestamp: new Date().toLocaleString()

    };

    monitorHistory.unshift(record);

    // Retain only the latest 100 records
    monitorHistory = monitorHistory.slice(0, 100);

    saveMonitorHistory();

    renderMonitorHistory();
}


// ==========================================
// CLEAR SAVED THREAT HISTORY
// ==========================================

clearMonitorBtn.addEventListener("click", () => {

    monitorHistory = [];

    try {

        localStorage.removeItem(MONITOR_STORAGE_KEY);

    } catch (error) {

        console.error("Could not clear saved history:", error);

    }

    renderMonitorHistory();

    statusMessage.textContent =
        "Threat history cleared successfully.";

});

// Advanced Threat Investigation Event Listeners

if (threatSearch) {
    threatSearch.addEventListener("input", renderInvestigationFeed);
}

if (threatFilter) {
    threatFilter.addEventListener("change", renderInvestigationFeed);
}
if (closeThreatDetails) {
    closeThreatDetails.addEventListener("click", () => {
        threatDetails.hidden = true;
    });
}
// Load saved threat history
loadMonitorHistory();

// Start the application
initializeApplication();

