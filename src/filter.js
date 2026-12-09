// checking post for unwanted activity
export function checkPost(text) {
    // lowercasing upper case characters
    const lower = text.toLowerCase(); 
    const scamPhrases = ["send deposit", "transfer money", "bank transfer", "gift card"];

    for (const phrase of scamPhrases) {
        if (lower.includes(phrase)) {
            return 'Contains "' + phrase + '", a common scam warning sign.';
        }
    }
    return null;
}