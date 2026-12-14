
export class NLPEngine {

    constructor(lexicon) {
        this.lexicon = lexicon || {};

        // Default English stop words.
        // Additional stop words can be supplied through lexicon.json.
        this.defaultStopWords = [
            "the", "is", "a", "an", "and", "or",
            "to", "of", "in", "on", "at", "for",
            "with", "from", "by", "be", "been",
            "being", "are", "was", "were", "it",
            "this", "that", "these", "those",
            "your", "you", "we", "they", "he",
            "she", "i", "me", "my", "our"
        ];

        // Words that may reverse or change meaning.
        this.defaultNegations = [
            "not", "never", "no", "cannot",
            "cant", "don't", "dont", "isn't",
            "isnt", "wasn't", "wasnt", "won't",
            "wont", "without", "neither"
        ];

        // Words that increase the intensity of a statement.
        this.defaultIntensifiers = [
            "immediately", "urgent", "urgently",
            "extremely", "very", "highly",
            "now", "rightaway", "critical"
        ];

        // Categories used for NLP configuration,
        // rather than suspicious phrase detection.
        this.configCategories = [
            "stopWords",
            "negations",
            "intensifiers",
            "language"
        ];
    }

    // =========================================
    // 1. TEXT NORMALIZATION
    // =========================================

    normalize(text) {

        if (typeof text !== "string") {
            return "";
        }

        return text
            .toLowerCase()
            .replace(/[^\p{L}\p{N}\s@./:+-]/gu, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    // =========================================
    // 2. TOKENIZATION
    // =========================================

    tokenize(text) {

        return this.normalize(text)
            .split(/\s+/)
            .filter(word => word.length > 0);
    }

    // =========================================
    // 3. STOP WORD REMOVAL
    // =========================================

    removeStopWords(tokens) {

        const customWords = Array.isArray(this.lexicon.stopWords)
            ? this.lexicon.stopWords
            : [];

        const stopWords = new Set([
            ...this.defaultStopWords,
            ...customWords.map(word => this.normalize(word))
        ]);

        return tokens.filter(token => !stopWords.has(token));
    }

    // =========================================
    // 4. BASIC MORPHOLOGICAL STEMMING
    // =========================================

    stemWord(word) {

        if (!word || word.length <= 3) {
            return word;
        }

        // Basic suffix removal for English words.
        // This is a lightweight heuristic, not a full
        // linguistic stemming algorithm.

        const suffixes = [
            "ingly", "edly", "ation",
            "ments", "ment", "ness",
            "ing", "ied", "ies",
            "ed", "ly", "es", "s"
        ];

        for (const suffix of suffixes) {

            if (
                word.endsWith(suffix) &&
                word.length - suffix.length >= 3
            ) {

                if (suffix === "ies") {
                    return word.slice(0, -3) + "y";
                }

                if (suffix === "ied") {
                    return word.slice(0, -3) + "y";
                }

                return word.slice(0, -suffix.length);
            }
        }

        return word;
    }

    stemTokens(tokens) {

        return tokens.map(token => this.stemWord(token));
    }

    // =========================================
    // 5. N-GRAM EXTRACTION
    // =========================================

    generateNGrams(tokens, size) {

        const ngrams = [];

        for (let i = 0; i <= tokens.length - size; i++) {

            ngrams.push(
                tokens.slice(i, i + size).join(" ")
            );
        }

        return ngrams;
    }

    extractNGrams(tokens) {

        return {
            unigrams: this.generateNGrams(tokens, 1),
            bigrams: this.generateNGrams(tokens, 2),
            trigrams: this.generateNGrams(tokens, 3)
        };
    }

    // =========================================
    // 6. SUSPICIOUS PATTERN DETECTION
    // =========================================

    getDetectionCategories() {

        return Object.entries(this.lexicon)
            .filter(([category, phrases]) => {

                return (
                    !this.configCategories.includes(category) &&
                    Array.isArray(phrases)
                );

            });
    }

    detectPatterns(text) {

        const features = {};

        const normalizedText = " " +
            this.normalize(text) + " ";

        for (const [category, phrases] of
            this.getDetectionCategories()) {

            features[category] = phrases.some(phrase => {

                const normalizedPhrase =
                    this.normalize(phrase);

                if (!normalizedPhrase) {
                    return false;
                }

                return normalizedText.includes(
                    " " + normalizedPhrase + " "
                );

            });
        }

        return features;
    }

    // =========================================
    // 7. MATCHED PHRASES AND SUSPICIOUS TOKENS
    // =========================================

    detectMatchedPhrases(text) {

        const normalizedText = " " +
            this.normalize(text) + " ";

        const matchedPhrases = [];

        const suspiciousTokens = new Set();

        for (const [category, phrases] of
            this.getDetectionCategories()) {

            for (const phrase of phrases) {

                const normalizedPhrase =
                    this.normalize(phrase);

                if (
                    normalizedPhrase &&
                    normalizedText.includes(
                        " " + normalizedPhrase + " "
                    )
                ) {

                    matchedPhrases.push({
                        category: category,
                        phrase: phrase
                    });

                    const words = this.tokenize(phrase);

                    words.forEach(word => {
                        suspiciousTokens.add(word);
                    });
                }
            }
        }

        return {
            matchedPhrases,
            suspiciousTokens: [...suspiciousTokens]
        };
    }

    // =========================================
    // 8. NEGATION DETECTION
    // =========================================

    detectNegation(tokens) {

        const customNegations =
            Array.isArray(this.lexicon.negations)
                ? this.lexicon.negations
                : [];

        const negations = new Set([
            ...this.defaultNegations,
            ...customNegations.map(word =>
                this.normalize(word)
            )
        ]);

        const detected = [];

        tokens.forEach((token, index) => {

            if (negations.has(token)) {

                detected.push({
                    word: token,
                    position: index
                });

            }

        });

        return detected;
    }

    // =========================================
    // 9. INTENSIFIER DETECTION
    // =========================================

    detectIntensifiers(tokens) {

        const customIntensifiers =
            Array.isArray(this.lexicon.intensifiers)
                ? this.lexicon.intensifiers
                : [];

        const intensifiers = new Set([
            ...this.defaultIntensifiers,
            ...customIntensifiers.map(word =>
                this.normalize(word)
            )
        ]);

        return tokens.filter(token =>
            intensifiers.has(token)
        );
    }

    // =========================================
    // 10. KENYAN PHONE NUMBER DETECTION
    // =========================================

    detectPhoneNumbers(text) {

        return text.match(
            /(?:\+254|254|0)(?:7|1)\d{8}\b/g
        ) || [];
    }

    // =========================================
    // 11. TRANSACTION CODE DETECTION
    // =========================================

    detectTransactionCodes(text) {

        return text.match(
            /\b(?=[A-Z0-9]{10}\b)(?=.*[A-Z])(?=.*\d)[A-Z0-9]{10}\b/gi
        ) || [];
    }

    // =========================================
    // 12. URL DETECTION
    // =========================================

    detectLinks(text) {

        return text.match(
            /(?:https?:\/\/|www\.)[^\s]+/gi
        ) || [];
    }

    // =========================================
    // 13. AMOUNT DETECTION
    // =========================================

    detectAmounts(text) {

        return text.match(
            /\b(?:KSh|KES|Shs?\.?)\s?[\d,]+(?:\.\d{1,2})?|\b\d+(?:\.\d{1,2})?\s?(?:KSh|KES)\b/gi
        ) || [];
    }

    // =========================================
    // 14. NAMED ENTITY RECOGNITION
    // =========================================

    detectNamedEntities(text) {

        return {

            phoneNumbers:
                this.detectPhoneNumbers(text),

            transactionCodes:
                this.detectTransactionCodes(text),

            urls:
                this.detectLinks(text),

            monetaryAmounts:
                this.detectAmounts(text)

        };
    }

    // =========================================
    // 15. MAIN NLP ANALYSIS FUNCTION
    // =========================================

    analyze(message, sender = "") {

        if (
            typeof message !== "string" ||
            !message.trim()
        ) {

            throw new Error(
                "Please enter an SMS message."
            );

        }

        // Normalize message.
        const normalizedText =
            this.normalize(message);

        // Tokenize message.
        const tokens =
            this.tokenize(message);

        // Remove stop words.
        const filteredTokens =
            this.removeStopWords(tokens);

        // Apply basic stemming.
        const stemmedTokens =
            this.stemTokens(filteredTokens);

        // Generate N-grams.
        const ngrams =
            this.extractNGrams(filteredTokens);

        // Detect suspicious features.
        const features =
            this.detectPatterns(message);

        // Detect exact suspicious phrases.
        const matchedData =
            this.detectMatchedPhrases(message);

        // Detect negations.
        const negations =
            this.detectNegation(tokens);

        // Detect intensifiers.
        const intensifiers =
            this.detectIntensifiers(tokens);

        // Extract named entities.
        const entities =
            this.detectNamedEntities(message);

        // Count detected suspicious categories.
        const suspiciousIndicators =
            Object.values(features)
                .filter(Boolean).length;

        // Return structured NLP results.
        return {

            originalMessage: message,

            normalizedText: normalizedText,

            sender: sender,

            tokens: tokens,

            filteredTokens: filteredTokens,

            stemmedTokens: stemmedTokens,

            ngrams: ngrams,

            wordCount: tokens.length,

            phoneNumbers: entities.phoneNumbers,

            transactionCodes: entities.transactionCodes,

            links: entities.urls,

            namedEntities: entities,

            features: features,

            matchedPhrases:
                matchedData.matchedPhrases,

            suspiciousTokens:
                matchedData.suspiciousTokens,

            negations: negations,

            intensifiers: intensifiers,

            suspiciousIndicators:
                suspiciousIndicators

        };

    }

}
