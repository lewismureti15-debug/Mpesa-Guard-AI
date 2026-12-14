
export class InferenceEngine {

    constructor(knowledgeBase) {

        this.knowledgeBase = knowledgeBase;

        if (
            !knowledgeBase ||
            !Array.isArray(knowledgeBase.rules)
        ) {
            throw new Error(
                "Invalid knowledge base. A rules array is required."
            );
        }
    }

    // =====================================
    // 1. EVALUATE INDIVIDUAL CONDITIONS
    // =====================================

    evaluateCondition(condition, features) {

        if (
            !condition ||
            typeof condition.feature !== "string"
        ) {
            return false;
        }

        const actualValue = features[condition.feature];

        switch (condition.operator) {

            case "equals":
                return actualValue === condition.value;

            case "greaterThan":
                return (
                    Number.isFinite(Number(actualValue)) &&
                    Number.isFinite(Number(condition.value)) &&
                    Number(actualValue) > Number(condition.value)
                );

            case "contains":
                return (
                    Array.isArray(actualValue) &&
                    actualValue.includes(condition.value)
                );

            default:
                return false;
        }
    }

    // =====================================
    // 2. EVALUATE COMPLETE RULES
    // =====================================

    evaluateRule(rule, features) {

        if (
            !rule ||
            !Array.isArray(rule.conditions) ||
            rule.conditions.length === 0
        ) {
            return false;
        }

        // Every condition must be satisfied.
        return rule.conditions.every(condition =>
            this.evaluateCondition(condition, features)
        );
    }

    // =====================================
    // 3. COMBINE CERTAINTY FACTORS
    // =====================================

    combineCertaintyFactors(factors) {

        if (!Array.isArray(factors) || factors.length === 0) {
            return 0;
        }

        let combined = 0;

        for (const factor of factors) {

            const current = Number(factor);

            // Ignore invalid certainty factors.
            if (
                !Number.isFinite(current) ||
                current < 0 ||
                current > 1
            ) {
                continue;
            }

            combined =
                combined + current * (1 - combined);
        }

        return Math.min(1, Math.max(0, combined));
    }

    // =====================================
    // 4. GENERATE SECURITY RECOMMENDATIONS
    // =====================================

    generateRecommendation(classification) {

        switch (classification) {

            case "HIGH_RISK":

                return (
                    "High-risk indicators detected. " +
                    "Do not share your PIN, OTP or password. " +
                    "Do not click suspicious links. " +
                    "Verify through official M-Pesa channels."
                );

            case "SUSPICIOUS":

                return (
                    "Suspicious language detected. " +
                    "Exercise caution and independently " +
                    "verify the sender before taking action."
                );

            default:

                return (
                    "No configured fraud rule was activated. " +
                    "This does not prove the message is legitimate. " +
                    "Verify unexpected requests independently."
                );
        }
    }

    // =====================================
    // 5. MAIN INFERENCE PROCESS
    // =====================================

    analyze(features = {}) {

        if (
            !features ||
            typeof features !== "object" ||
            Array.isArray(features)
        ) {
            throw new Error(
                "Invalid features supplied to the inference engine."
            );
        }

        const activatedRules = [];

        // Store the evaluation result of every rule.
        const ruleResults = [];

        // =====================================
        // FORWARD CHAINING
        // =====================================

        for (const rule of this.knowledgeBase.rules) {

            const activated = this.evaluateRule(
                rule,
                features
            );

            ruleResults.push({

                ruleId: rule.id,

                ruleName: rule.name,

                activated: activated

            });

            if (activated) {

                activatedRules.push(rule);

            }
        }

        // =====================================
        // SEPARATE CLASSIFICATION RULES
        // =====================================

        const highRiskRules = activatedRules.filter(
            rule => rule.classification === "HIGH_RISK"
        );

        const suspiciousRules = activatedRules.filter(
            rule => rule.classification === "SUSPICIOUS"
        );

        // =====================================
        // COMBINE CERTAINTY FACTORS
        // =====================================

        const certaintyFactors = activatedRules.map(
            rule => rule.certaintyFactor
        );

        const combinedCF = this.combineCertaintyFactors(
            certaintyFactors
        );

        // =====================================
        // DETERMINE FINAL CLASSIFICATION
        // =====================================

        let classification = "NEEDS_REVIEW";

        if (highRiskRules.length > 0) {

            classification = "HIGH_RISK";

        } else if (suspiciousRules.length > 0) {

            classification = "SUSPICIOUS";

        }

        // =====================================
        // CALCULATE RISK SCORE
        // =====================================

        // This is a rule-based indicator,
        // not a calibrated probability of fraud.

        const riskScore = Math.round(combinedCF * 100);

        // =====================================
        // GENERATE RECOMMENDATION
        // =====================================

        const recommendation = this.generateRecommendation(
            classification
        );

        // =====================================
        // RETURN INFERENCE RESULTS
        // =====================================

        return {

            classification: classification,

            riskScore: riskScore,

            certaintyFactor: combinedCF,

            activatedRules: activatedRules,

            activatedRuleCount: activatedRules.length,

            ruleResults: ruleResults,

            recommendation: recommendation

        };
    }
}
