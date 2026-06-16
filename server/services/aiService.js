const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-3.1-flash-lite' });

/**
 * Helper: Parse JSON safely from Gemini response text
 */
function parseJSON(text) {
    try {
        // Strip markdown code fences if present
        const cleaned = text.replace(/```json|```/g, '').trim();
        return JSON.parse(cleaned);
    } catch {
        return null;
    }
}

/**
 * FEATURE 1: Generate a product listing from condition + seller notes
 * @param {string} condition - Product condition
 * @param {string} notes - Seller notes
 * @param {string} category - Optional category hint
 * @returns {object} { title, description, category, tags }
 */
async function generateListing(condition, notes, category = '') {
    const prompt = `
You are a marketplace listing expert. Generate a compelling product listing based on the seller's inputs.

Seller provided:
- Condition: ${condition}
- Notes: ${notes || 'No additional notes'}
- Category hint: ${category || 'Unknown'}

Generate a JSON object with exactly these fields:
{
  "title": "A concise, SEO-friendly product title (max 10 words)",
  "description": "A detailed, honest description (3-4 sentences, mention condition and key features)",
  "category": "One of: Electronics, Furniture, Clothing, Books, Sports, Vehicles, Others",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"]
}

Return ONLY valid JSON, no markdown, no extra text.`;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const parsed = parseJSON(text);
        if (!parsed) throw new Error('Invalid JSON from AI');
        return parsed;
    } catch (err) {
        console.error('AI generateListing error:', err.message);
        // Fallback response
        return {
            title: 'Quality Product for Sale',
            description: `${condition} item available. ${notes || ''}`.trim(),
            category: category || 'Others',
            tags: ['sale', 'secondhand', condition.toLowerCase().replace(/\s+/g, '-')]
        };
    }
}

/**
 * FEATURE 2: Recommend a price range for a product
 * @param {string} category - Product category
 * @param {string} brand - Brand name
 * @param {string} ageMonths - Age in months
 * @param {string} condition - Product condition
 * @returns {object} { minPrice, maxPrice, confidence, reasoning }
 */
async function recommendPrice(category, brand, ageMonths, condition) {
    const prompt = `
You are a pricing expert for a second-hand marketplace in India.

Product details:
- Category: ${category}
- Brand: ${brand || 'Unknown brand'}
- Age: ${ageMonths} months old
- Condition: ${condition}

Provide a realistic price recommendation in Indian Rupees (INR) for this used product.

Return ONLY a JSON object with exactly these fields:
{
  "minPrice": <number in INR>,
  "maxPrice": <number in INR>,
  "confidence": <number 0-100 representing how confident you are>,
  "reasoning": "One sentence explaining the price range"
}

Return ONLY valid JSON, no markdown, no extra text.`;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const parsed = parseJSON(text);
        if (!parsed || !parsed.minPrice) throw new Error('Invalid response');
        return parsed;
    } catch (err) {
        console.error('AI recommendPrice error:', err.message);
        return {
            minPrice: null,
            maxPrice: null,
            confidence: 0,
            reasoning: 'Could not generate price recommendation at this time.'
        };
    }
}

/**
 * FEATURE 3: Detect fraud/suspicious content in a listing
 * @param {string} title - Product title
 * @param {string} description - Product description
 * @param {number} price - Listed price
 * @param {string} category - Category
 * @returns {object} { score, level, reasons }
 */
async function detectFraud(title, description, price, category) {
    const prompt = `
You are a fraud detection system for an online marketplace. Analyze this product listing for suspicious activity.

Listing details:
- Title: "${title}"
- Description: "${description}"
- Price: ₹${price}
- Category: ${category}

Check for:
1. Unrealistically low or high prices for the category
2. Scam keywords (e.g., "WhatsApp only", "advance payment", "100% genuine", "urgent sell")
3. Requests for external payments outside the platform
4. Suspicious phrases or false urgency
5. Duplicate/generic descriptions
6. Grammar/spelling that suggests AI spam

Return ONLY a JSON object with exactly these fields:
{
  "score": <number 0-100, where 0=completely safe, 100=definite fraud>,
  "level": "<Low|Medium|High>",
  "reasons": ["reason1", "reason2"]
}

If nothing suspicious, return score < 20 and level "Low" with empty reasons array.
Return ONLY valid JSON, no markdown, no extra text.`;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const parsed = parseJSON(text);
        if (!parsed) throw new Error('Invalid response');
        return {
            score: Math.min(100, Math.max(0, Number(parsed.score) || 0)),
            level: ['Low', 'Medium', 'High'].includes(parsed.level) ? parsed.level : 'Low',
            reasons: Array.isArray(parsed.reasons) ? parsed.reasons : []
        };
    } catch (err) {
        console.error('AI detectFraud error:', err.message);
        return { score: 0, level: 'Low', reasons: [] };
    }
}

/**
 * FEATURE 4: AI Buyer Assistant Filter Extractor
 */
async function extractAssistantFilters(query, history = []) {
    let historyText = '';
    if (history && history.length > 0) {
        const recentHistory = history.slice(-6);
        historyText = '\nRecent conversation history:\n' +
            recentHistory.map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.text}`).join('\n') + '\n';
    }

    const prompt = `
You are a search filter extractor for a second-hand marketplace.
${historyText}
Current User message: "${query}"

Extract structured search filters for the database based on the user's message and conversation history.
Available categories: Electronics, Furniture, Clothing, Books, Sports, Vehicles, Others.

Return ONLY a JSON object:
{
  "category": "<category or null>",
  "maxPrice": <max price in INR as number, or null>,
  "minPrice": <min price in INR as number, or null>,
  "brand": "<brand name or null>",
  "keyword": "<specific model, color, feature, or null. Do NOT include generic category names like 'phone', 'laptop', 'furniture', 'car', 'clothing', 'book', 'sports', or the brand name itself. Set to null if none.>",
  "condition": "<New|Used - Like New|Used - Good|Used - Fair|null>"
}

IMPORTANT: Do NOT infer parent brand names that are not explicitly present in the query text. For example, if the query is "fortuner", do NOT output brand as "Toyota" since "Toyota" is not in the text; set brand to null and keyword to "fortuner". Only set brand to "Toyota" if the user explicitly typed "Toyota Fortuner" or "Toyota".

Return ONLY valid JSON, no markdown, no extra text.`;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const parsed = parseJSON(text);
        if (!parsed) throw new Error('Invalid response');
        return parsed;
    } catch (err) {
        console.error('AI extractAssistantFilters error:', err.message);
        return { category: null, maxPrice: null, minPrice: null, brand: null, keyword: query, condition: null };
    }
}

/**
 * FEATURE 4b: AI Buyer Assistant Response Generator
 */
async function generateAssistantResponse(query, history = [], products = []) {
    let historyText = '';
    if (history && history.length > 0) {
        const recentHistory = history.slice(-6);
        historyText = '\nRecent conversation history:\n' +
            recentHistory.map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.text}`).join('\n') + '\n';
    }

    let productsText = 'No matching products found in our marketplace.';
    if (products && products.length > 0) {
        productsText = 'Here are the matching products currently listed in our marketplace:\n' +
            products.map((p, idx) => `${idx + 1}. Title: "${p.title}", Category: "${p.category}", Brand: "${p.brand || 'N/A'}", Price: ₹${p.price}, Condition: "${p.condition}", Description: "${p.description}"`).join('\n');
    }

    const prompt = `
You are a helpful and friendly AI shopping assistant for an Indian second-hand marketplace.
${historyText}
Available Marketplace Products for this turn:
${productsText}

Current User Message: "${query}"

Reply to the user's message in a friendly, conversational manner (1-3 sentences).
- If they are searching for products, acknowledge what you found or suggest options.
- If they ask about details (like description, price, condition, scratches, battery health) of a product in the list, look at the description and details provided above and explain it to them clearly.
- If no products match, politely let them know and suggest they adjust their filters or check back later.
- Do NOT make up any details or products that are not listed in the "Available Marketplace Products" above.

Return ONLY the plain text response. No JSON, no markdown code fences.`;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        return text.trim();
    } catch (err) {
        console.error('AI generateAssistantResponse error:', err.message);
        return `I can help you with that. Found ${products.length} products.`;
    }
}

/**
 * FEATURE 5: Natural Language Search — extract filters from search query
 * @param {string} query - Search string like "Samsung phone under 20k"
 * @returns {object} filters object
 */
async function extractSearchFilters(query) {
    const prompt = `
You are a search filter extractor for an Indian second-hand marketplace.

User search: "${query}"

Extract structured search filters. Available categories: Electronics, Furniture, Clothing, Books, Sports, Vehicles, Others.

Return ONLY a JSON object:
{
  "category": "<category or null>",
  "maxPrice": <max price in INR as number, or null>,
  "minPrice": <min price in INR as number, or null>,
  "brand": "<brand name or null>",
  "keyword": "<specific model, color, feature, or null. Do NOT include generic category names like 'phone', 'laptop', 'furniture', 'car', 'clothing', 'book', 'sports', or the brand name itself. Set to null if none.>",
  "condition": "<New|Used - Like New|Used - Good|Used - Fair|null>"
}

IMPORTANT: Do NOT infer parent brand names that are not explicitly present in the query text. For example, if the query is "fortuner", do NOT output brand as "Toyota" since "Toyota" is not in the text; set brand to null and keyword to "fortuner". Only set brand to "Toyota" if the user explicitly typed "Toyota Fortuner" or "Toyota".

Examples:
- "Samsung phone under 20000" → { category: "Electronics", maxPrice: 20000, brand: "Samsung", keyword: null }
- "cheap furniture" → { category: "Furniture", maxPrice: 5000, keyword: null }
- "gaming laptops" → { category: "Electronics", keyword: "gaming" }

Return ONLY valid JSON, no markdown, no extra text.`;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const parsed = parseJSON(text);
        if (!parsed) throw new Error('Invalid response');
        return parsed;
    } catch (err) {
        console.error('AI extractSearchFilters error:', err.message);
        return { category: null, maxPrice: null, minPrice: null, brand: null, keyword: query, condition: null };
    }
}

module.exports = {
    generateListing,
    recommendPrice,
    detectFraud,
    extractSearchFilters,
    extractAssistantFilters,
    generateAssistantResponse
};
