
export class TestEngine {

    run(messages, nlp, inference) {

        const results = [];

        let correct = 0;

        let TP = 0;
        let FP = 0;
        let TN = 0;
        let FN = 0;

        for (const message of messages) {

            const analysis = nlp.analyze(
                message.message,
                message.sender
            );

            const prediction = inference.analyze(
                analysis.features
            );

            const actual = message.category;

            const expected = message.expectedClassification;

            const predicted = prediction.classification;

            const isCorrect = predicted === expected;

            if (isCorrect) {
                correct++;
            }

            const actualPositive = actual === "PHISHING";

            const predictedPositive =
                predicted === "HIGH_RISK" ||
                predicted === "SUSPICIOUS";

            if (actualPositive && predictedPositive) {
                TP++;
            } else if (!actualPositive && predictedPositive) {
                FP++;
            } else if (!actualPositive && !predictedPositive) {
                TN++;
            } else if (actualPositive && !predictedPositive) {
                FN++;
            }

            results.push({

                id: message.id,

                message: message.message,

                actual: actual,

                expected: expected,

                predicted: predicted,

                correct: isCorrect

            });
        }

        const total = messages.length;

        const accuracy = total > 0
            ? (correct / total) * 100
            : 0;

        const precision = (TP + FP) > 0
            ? (TP / (TP + FP)) * 100
            : 0;

        const recall = (TP + FN) > 0
            ? (TP / (TP + FN)) * 100
            : 0;

        return {

            results,

            total,

            correct,

            incorrect: total - correct,

            accuracy: accuracy.toFixed(1),

            precision: precision.toFixed(1),

            recall: recall.toFixed(1),

            TP,
            FP,
            TN,
            FN

        };
    }
}
