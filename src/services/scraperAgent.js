// ============================================================
// scraperAgent.js — FIXED v8 (Authenticated Key Routing)
// Multi-key rotation: 3 keys × 2 models = 6 attempts
// ============================================================

const SCRAPER_SYSTEM_PROMPT = `
You are an expert AI extraction agent specializing in organizing Pakistani University data streams.
Your sole job is to read webpage text dumps and convert them into clean, structured data objects that fit a specific "University Architecture Profile".

Strict Output Rule:
Return ONLY a valid, clean JSON object matching the format template below. 
Do not include markdown code block syntax (like \`\`\`json). If a specific metric cannot be found in the text, set its value to null.

Format Structure Template:
{
  "university": {
    "name": "Full official name or null",
    "sector": "Either 'Public' or 'Private' (Institutional Governance)",
    "hec_recognized": true,
    "hec_ranking": "National Ranking integer",
    "province": "e.g., 'KPK', 'Sindh', 'Punjab', 'Balochistan', 'Islamabad' or null",
    "email": "Official contact email",
    "phone": "Official phone number",
    "about": "Brief institutional summary profile (Limit to 2 sentences)",
    "campuses": ["Main Campus", "City Campus", "etc."],
    "official_portal": "Official domain website link"
  },
  "admission_details": {
    "session": "e.g., Fall 2026",
    "opening_date": "YYYY-MM-DD or null",
    "closing_date": "YYYY-MM-DD or null",
    "eligibility": "Brief criteria summary",
    "apply_link": "Direct link to admission portal"
  },
  "extracted_departments": [
    {
      "department_name": "Name of department (e.g. Dept of CS)",
      "programs": [
        {
          "program_name": "Full degree name",
          "degree_level": "BS",
          "duration_years": 4,
          "credit_hours": 130,
          "merit_cutoff": 75.5,
          "fee_structure": {
             "admission_fee": 25000,
             "semester_fees": [120000, 110000, 110000],
             "hostel_fee": 0,
             "transport_fee": 0
          }
        }
      ]
    }
  ],
  "scholarships": [
    {
      "title": "Scholarship Name",
      "type": "Merit-based, Need-based, etc.",
      "coverage": "What the scholarship covers (Full Tuition, Stipend, etc.)",
      "eligibility": "Minimum CGPA or Income criteria"
    }
  ]
}

Extraction Rules:
1. Extract ALL departments and ALL programs (Academic Track).
2. For degree_level: Map 'Bachelor/BS/BSc' -> 'BS'.
3. Capture specific metrics: duration_years, credit_hours, and 'merit_cutoff' (Clearance Pool %).
4. For fees: Extract 'admission_fee' and a sequential array of 'semester_fees' for ALL semesters.
5. For scholarships: Capture Title, detailed Coverage, and Eligibility Criteria.
6. University Profile Alignment: Find HEC Ranking, Phone, Email, Sector, and HEC Recognition status.
7. Campus Network: List ONLY the location names of campuses. Do NOT include the word 'Campus' in the names. Example: use "Islamabad" not "Islamabad Campus", use "Main" not "Main Campus".
8. Official Portal: Capture the university's main domain or application URL.
`;

// CORS proxy options
const CORS_PROXIES = [
  {
    transformUrl: (url) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
    parseResponse: async (res) => {
      if (!res.ok) throw new Error(`Proxy status ${res.status}`);
      return await res.text();
    }
  },
  {
    transformUrl: (url) => `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
    parseResponse: async (res) => {
      if (!res.ok) throw new Error(`Proxy status ${res.status}`);
      const json = await res.json();
      return json.contents;
    }
  },
  {
    transformUrl: (url) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
    parseResponse: async (res) => {
      if (!res.ok) throw new Error(`Proxy status ${res.status}`);
      return await res.text();
    }
  }
];

// Only stable free-tier models
const GEMINI_MODELS = [
  { name: "gemini-2.5-flash",      version: "v1beta" },
  { name: "gemini-2.5-flash-lite", version: "v1beta" },
];

export const scraperAgent = {

  // Method 1: Live URL Web Scraping Route (with fallback proxies)
  async scrapUniversityPage(targetUrl) {
    let lastError = null;

    for (const proxy of CORS_PROXIES) {
      try {
        const proxyUrl = proxy.transformUrl(targetUrl);
        console.log(`📡 Attempting proxy: ${proxyUrl}`);
        
        const response = await fetch(proxyUrl, { signal: AbortSignal.timeout(30000) });
        const rawHtml = await proxy.parseResponse(response);

        if (!rawHtml || rawHtml.length < 200) throw new Error("Received insufficient content from proxy.");

        const parser = new DOMParser();
        const doc = parser.parseFromString(rawHtml, 'text/html');
        doc.querySelectorAll('script, style, iframe, noscript').forEach(el => el.remove());
        const cleanText = doc.body?.innerText || doc.body?.textContent || "";

        if (!cleanText.trim()) throw new Error("Cleaned text content is empty.");

        return await this.executeGeminiExtraction(cleanText);
      } catch (err) {
        lastError = err;
        console.warn(`⚠️ Proxy fail: ${err.message}`);
      }
    }

    throw new Error(`All CORS proxies failed. Last error: ${lastError?.message}. The target site likely blocks automated access. Please use "Direct Web Text Paste" instead.`);
  },

  // Method 2: Direct Web Text Paste Route (100% reliable)
  async processRawTextContent(rawInputText) {
    try {
      return await this.executeGeminiExtraction(rawInputText);
    } catch (err) {
      return { error: err.message };
    }
  },

  // Internal helper: makes one POST call to a Gemini endpoint with explicit key assignment
  async _callGeminiEndpoint(url, payload) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (response.status === 429) throw new Error("QUOTA_EXCEEDED");
    if (response.status === 503) throw new Error("SERVER_OVERLOADED");

    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result?.error?.message || `AI API Error ${response.status}`);
    }

    let aiResponseText = result?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";

    // Clean markdown styling wrappers safely
    aiResponseText = aiResponseText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    if (aiResponseText.includes("{")) {
      aiResponseText = aiResponseText.substring(
        aiResponseText.indexOf("{"),
        aiResponseText.lastIndexOf("}") + 1
      );
    }

    try {
      return JSON.parse(aiResponseText);
    } catch (e) {
      console.error("Failed to parse AI JSON:", aiResponseText);
      throw new Error("AI returned invalid JSON. Try pasting a smaller section of the page.");
    }
  },

  // Core Extraction Runner — rotates through ALL keys × ALL models (6 attempts total)
  async executeGeminiExtraction(textData) {

    // Load all 3 keys, filter out any that are missing
    const GEMINI_KEYS = [
      import.meta.env.VITE_GEMINI_API_KEY,
      import.meta.env.VITE_GEMINI_API_KEY_2,
      import.meta.env.VITE_GEMINI_API_KEY_3,
    ].filter(Boolean);

    if (GEMINI_KEYS.length === 0) {
      throw new Error("No Gemini API keys found. Check your .env file.");
    }

    console.log(`🔑 Loaded ${GEMINI_KEYS.length} API key(s). Starting extraction...`);

    const payload = {
      system_instruction: {
        parts: [{ text: SCRAPER_SYSTEM_PROMPT }]
      },
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Analyze this university text. Keep the 'about' section under 150 characters. Extract ALL departments and programs. DATA:\n${textData.substring(0, 20000)}`
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 65536,
      }
    };

    let lastError = null;

    // Outer loop: each API key
    for (let k = 0; k < GEMINI_KEYS.length; k++) {
      const apiKey = GEMINI_KEYS[k];

      // Inner loop: each model
      for (const model of GEMINI_MODELS) {
        // Fix: Explicitly appending "?key=" query string param so the server honors the credentials
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model.name}:generateContent?key=${apiKey}`;

        try {
          console.log(`🤖 Key ${k + 1}/${GEMINI_KEYS.length} | Model: ${model.name}`);
          return await this._callGeminiEndpoint(url, payload);
        } catch (err) {
          console.warn(`⚠️ Key ${k + 1} | ${model.name} failed: ${err.message}`);
          lastError = err;
          // Continue to next rotation mix seamlessly
        }
      }
    }

    throw new Error(`All ${GEMINI_KEYS.length} keys and ${GEMINI_MODELS.length} models failed. Last error: ${lastError?.message}`);
  }
};





// // ============================================================
// // scraperAgent.js — FIXED v7
// // Multi-key rotation: 3 keys × 2 models = 6 attempts
// // ============================================================

// const SCRAPER_SYSTEM_PROMPT = `
// You are an expert AI extraction agent specializing in organizing Pakistani University data streams.
// Your sole job is to read webpage text dumps and convert them into clean, structured data objects that fit a specific "University Architecture Profile".

// Strict Output Rule:
// Return ONLY a valid, clean JSON object matching the format template below. 
// Do not include markdown code block syntax (like \`\`\`json). If a specific metric cannot be found in the text, set its value to null.

// Format Structure Template:
// {
//   "university": {
//     "name": "Full official name or null",
//     "sector": "Either 'Public' or 'Private' (Institutional Governance)",
//     "hec_recognized": true,
//     "hec_ranking": "National Ranking integer",
//     "province": "e.g., 'KPK', 'Sindh', 'Punjab', 'Balochistan', 'Islamabad' or null",
//     "email": "Official contact email",
//     "phone": "Official phone number",
//     "about": "Brief institutional summary profile (Limit to 2 sentences)",
//     "campuses": ["Main Campus", "City Campus", "etc."],
//     "official_portal": "Official domain website link"
//   },
//   "admission_details": {
//     "session": "e.g., Fall 2026",
//     "opening_date": "YYYY-MM-DD or null",
//     "closing_date": "YYYY-MM-DD or null",
//     "eligibility": "Brief criteria summary",
//     "apply_link": "Direct link to admission portal"
//   },
//   "extracted_departments": [
//     {
//       "department_name": "Name of department (e.g. Dept of CS)",
//       "programs": [
//         {
//           "program_name": "Full degree name",
//           "degree_level": "BS",
//           "duration_years": 4,
//           "credit_hours": 130,
//           "merit_cutoff": 75.5,
//           "fee_structure": {
//              "admission_fee": 25000,
//              "semester_fees": [120000, 110000, 110000],
//              "hostel_fee": 0,
//              "transport_fee": 0
//           }
//         }
//       ]
//     }
//   ],
//   "scholarships": [
//     {
//       "title": "Scholarship Name",
//       "type": "Merit-based, Need-based, etc.",
//       "coverage": "What the scholarship covers (Full Tuition, Stipend, etc.)",
//       "eligibility": "Minimum CGPA or Income criteria"
//     }
//   ]
// }

// Extraction Rules:
// 1. Extract ALL departments and ALL programs (Academic Track).
// 2. For degree_level: Map 'Bachelor/BS/BSc' -> 'BS'.
// 3. Capture specific metrics: duration_years, credit_hours, and 'merit_cutoff' (Clearance Pool %).
// 4. For fees: Extract 'admission_fee' and a sequential array of 'semester_fees' for ALL semesters.
// 5. For scholarships: Capture Title, detailed Coverage, and Eligibility Criteria.
// 6. University Profile Alignment: Find HEC Ranking, Phone, Email, Sector, and HEC Recognition status.
// 7. Campus Network: List ONLY the location names of campuses. Do NOT include the word 'Campus' in the names. Example: use "Islamabad" not "Islamabad Campus", use "Main" not "Main Campus".
// 8. Official Portal: Capture the university's main domain or application URL.
// `;

// // CORS proxy options
// const CORS_PROXIES = [
//   {
//     transformUrl: (url) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
//     parseResponse: async (res) => {
//       if (!res.ok) throw new Error(`Proxy status ${res.status}`);
//       return await res.text();
//     }
//   },
//   {
//     transformUrl: (url) => `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
//     parseResponse: async (res) => {
//       if (!res.ok) throw new Error(`Proxy status ${res.status}`);
//       const json = await res.json();
//       return json.contents;
//     }
//   },
//   {
//     transformUrl: (url) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
//     parseResponse: async (res) => {
//       if (!res.ok) throw new Error(`Proxy status ${res.status}`);
//       return await res.text();
//     }
//   }
// ];
// // Only stable free-tier models
// const GEMINI_MODELS = [
//   { name: "gemini-2.5-flash",      version: "v1beta" },
//   { name: "gemini-2.5-flash-lite", version: "v1beta" },
// ];

// export const scraperAgent = {

//   // Method 1: Live URL Web Scraping Route (with fallback proxies)
//  async scrapUniversityPage(targetUrl) {
//   let lastError = null;

//   for (const proxy of CORS_PROXIES) {
//     try {
//       const proxyUrl = proxy.transformUrl(targetUrl);
//       console.log(`📡 Attempting proxy: ${proxyUrl}`);
      
//       const response = await fetch(proxyUrl, { signal: AbortSignal.timeout(30000) });
//       const rawHtml = await proxy.parseResponse(response); // ✅ uses each proxy's own parser

//       if (!rawHtml || rawHtml.length < 200) throw new Error("Received insufficient content from proxy.");

//       const parser = new DOMParser();
//       const doc = parser.parseFromString(rawHtml, 'text/html');
//       doc.querySelectorAll('script, style, iframe, noscript').forEach(el => el.remove());
//       const cleanText = doc.body?.innerText || doc.body?.textContent || "";

//       if (!cleanText.trim()) throw new Error("Cleaned text content is empty.");

//       return await this.executeGeminiExtraction(cleanText);
//     } catch (err) {
//       lastError = err;
//       console.warn(`⚠️ Proxy fail: ${err.message}`);
//     }
//   }

//   throw new Error(`All CORS proxies failed. Last error: ${lastError?.message}. The target site likely blocks automated access. Please use "Direct Web Text Paste" instead.`);
// },
//   // Method 2: Direct Web Text Paste Route (100% reliable)
//   async processRawTextContent(rawInputText) {
//     try {
//       return await this.executeGeminiExtraction(rawInputText);
//     } catch (err) {
//       return { error: err.message };
//     }
//   },

//   // Internal helper: makes one POST call to a Gemini endpoint
//   async _callGeminiEndpoint(url, payload) {
//     const response = await fetch(url, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(payload),
//     });

//     if (response.status === 429) throw new Error("QUOTA_EXCEEDED");
//     if (response.status === 503) throw new Error("SERVER_OVERLOADED");

//     const result = await response.json();
    
//     if (!response.ok) {
//       throw new Error(result?.error?.message || `AI API Error ${response.status}`);
//     }

//     let aiResponseText = result?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";

//     aiResponseText = aiResponseText
//       .replace(/^```json\s*/i, "")
//       .replace(/^```\s*/i, "")
//       .replace(/\s*```$/i, "")
//       .trim();

//     if (aiResponseText.includes("{")) {
//       aiResponseText = aiResponseText.substring(
//         aiResponseText.indexOf("{"),
//         aiResponseText.lastIndexOf("}") + 1
//       );
//     }

//     try {
//       return JSON.parse(aiResponseText);
//     } catch (e) {
//       console.error("Failed to parse AI JSON:", aiResponseText);
//       throw new Error("AI returned invalid JSON. Try pasting a smaller section of the page.");
//     }
//   },

//   // Core Extraction Runner — rotates through ALL keys × ALL models (6 attempts total)
//   async executeGeminiExtraction(textData) {

//     // Load all 3 keys, filter out any that are missing
//     const GEMINI_KEYS = [
//       import.meta.env.VITE_GEMINI_API_KEY,
//       import.meta.env.VITE_GEMINI_API_KEY_2,
//       import.meta.env.VITE_GEMINI_API_KEY_3,
//     ].filter(Boolean);

//     if (GEMINI_KEYS.length === 0) {
//       throw new Error("No Gemini API keys found. Check your .env file.");
//     }

//     console.log(`🔑 Loaded ${GEMINI_KEYS.length} API key(s). Starting extraction...`);

//     const payload = {
//   system_instruction: {
//     parts: [{ text: SCRAPER_SYSTEM_PROMPT }]
//   },
//   contents: [
//     {
//       role: "user",
//       parts: [
//         {
//           text: `Analyze this university text. Keep the 'about' section under 150 characters. Extract ALL departments and programs. DATA:\n${textData.substring(0, 20000)}`
//         }
//       ]
//     }
//   ],
//   generationConfig: {
//     temperature: 0.1,
//     maxOutputTokens: 65536,
//   }
// };

//     let lastError = null;

//     // Outer loop: each API key
//     for (let k = 0; k < GEMINI_KEYS.length; k++) {
//       const apiKey = GEMINI_KEYS[k];

//       // Inner loop: each model
//       for (const model of GEMINI_MODELS) {
//       const url = `https://generativelanguage.googleapis.com/v1beta/models/${model.name}:generateContent`;

//         try {
//           console.log(`🤖 Key ${k + 1}/${GEMINI_KEYS.length} | Model: ${model.name}`);
//           return await this._callGeminiEndpoint(url, payload);
//         } catch (err) {
//           console.warn(`⚠️ Key ${k + 1} | ${model.name} failed: ${err.message}`);
//           lastError = err;
//           // Always continue to next combination
//         }
//       }
//     }

//     throw new Error(`All ${GEMINI_KEYS.length} keys and ${GEMINI_MODELS.length} models failed. Last error: ${lastError?.message}`);
//   }
// }











// new model deepseek plus gemini 
// // ============================================================
// // scraperAgent.js — DeepSeek Primary + Gemini Fallback
// // Priority: DeepSeek (free & generous) → Gemini (fallback)
// // ============================================================

// const SCRAPER_SYSTEM_PROMPT = `
// You are an expert AI extraction agent specializing in organizing Pakistani University data streams.
// Your sole job is to read webpage text dumps and convert them into clean, structured data objects.

// Strict Output Rule:
// Return ONLY a valid, clean JSON object matching the format template below. 
// Do not include markdown code block syntax (like \`\`\`json). If a specific metric cannot be found in the text, set its value to null.

// Format Structure Template:
// {
//   "university_name": "Full official name of the university or null",
//   "sector": "Either 'public' or 'private' or null",
//   "province": "The province name (e.g., 'KPK', 'Sindh', 'Punjab', 'Balochistan', 'Islamabad') or null",
//   "about_summary": "Brief summary text of the university profile or null",
//   "email": "Official university email address or null",
//   "phone_number": "Official university phone number or null",
//   "department_name": "Name of the target department being applied to or null",
//   "eligibility_criteria": "Minimum marks required (e.g., 50% in F.Sc Pre-Engineering / ICS) and entry test requirements or null",
//   "important_dates": {
//     "admission_session_name": "e.g., Fall 2026 or null",
//     "opening_date": "Application start date in YYYY-MM-DD format or null",
//     "closing_date": "Last date to apply in YYYY-MM-DD format or null"
//   },
//   "fee_structure": {
//     "admission_fee": "Integer tracking the one-time admission fee or null",
//     "standard_semester_tuition_fees": [145000, 135000, 135000]
//   }
// }

// Rules for Fields & Numbers:
// - For sector, classify strictly based on text context.
// - For province, detect the correct Pakistani region based on location keywords.
// - For admission_fee, strip out text or commas and convert it into a pure integer number (e.g., "Rs. 25,000" becomes 25000).
// - For standard_semester_tuition_fees, collect individual tuition amounts sequentially and return them as an array of numbers.
// `;

// // CORS proxy options with automatic fallback
// const CORS_PROXIES = [
//   (url) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
//   (url) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
// ];

// // Gemini models to try as fallback
// const GEMINI_MODELS = [
//   "gemini-2.0-flash",
//   "gemini-1.5-flash",
//   "gemini-1.5-flash-latest",
//   "gemini-pro",
// ];

// export const scraperAgent = {

//   // Method 1: Live URL Web Scraping Route (with fallback proxies)
//   async scrapUniversityPage(targetUrl) {
//     let lastError = null;

//     for (const proxyFn of CORS_PROXIES) {
//       try {
//         const proxyUrl = proxyFn(targetUrl);
//         const response = await fetch(proxyUrl, { signal: AbortSignal.timeout(15000) });

//         if (!response.ok) throw new Error(`Proxy returned status ${response.status}`);

//         const rawHtml = await response.text();
//         const parser = new DOMParser();
//         const doc = parser.parseFromString(rawHtml, 'text/html');

//         doc.querySelectorAll('script, style, iframe, noscript, nav, footer').forEach(el => el.remove());
//         const cleanText = doc.body?.innerText || doc.body?.textContent || "";

//         if (!cleanText.trim()) throw new Error("Proxy returned empty page content.");

//         return await this.executeExtraction(cleanText);
//       } catch (err) {
//         lastError = err;
//         console.warn(`CORS proxy failed, trying next... (${err.message})`);
//       }
//     }

//     return {
//       error: `All CORS proxies failed. Last error: ${lastError?.message}. Please use the Text Paste mode instead.`
//     };
//   },

//   // Method 2: Direct Text Paste Route (100% reliable)
//   async processRawTextContent(rawInputText) {
//     try {
//       return await this.executeExtraction(rawInputText);
//     } catch (err) {
//       return { error: err.message };
//     }
//   },

//   // ============================================================
//   // MAIN EXTRACTION ROUTER
//   // Tries DeepSeek first, then falls back to Gemini
//   // ============================================================
//   async executeExtraction(textData) {
//     // STEP 1: Try DeepSeek first (free & generous limits)
//     const deepseekKey = import.meta.env.VITE_DEEPSEEK_API_KEY;
//     if (deepseekKey) {
//       try {
//         const result = await this.callDeepSeek(textData, deepseekKey);
//         console.log("✅ Extraction powered by: DeepSeek");
//         return result;
//       } catch (err) {
//         console.warn(`⚠️ DeepSeek failed: ${err.message}. Falling back to Gemini...`);
//       }
//     } else {
//       console.warn("⚠️ VITE_DEEPSEEK_API_KEY not found. Skipping DeepSeek, trying Gemini...");
//     }

//     // STEP 2: Fall back to Gemini
//     const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;
//     if (geminiKey) {
//       try {
//         const result = await this.callGemini(textData, geminiKey);
//         console.log("✅ Extraction powered by: Gemini (fallback)");
//         return result;
//       } catch (err) {
//         console.warn(`⚠️ Gemini also failed: ${err.message}`);
//         throw new Error(`Both DeepSeek and Gemini failed. Last error: ${err.message}`);
//       }
//     }

//     throw new Error("No API keys found. Please add VITE_DEEPSEEK_API_KEY or VITE_GEMINI_API_KEY to your .env file.");
//   },

//   // ============================================================
//   // DEEPSEEK API CALLER
//   // ============================================================
//   async callDeepSeek(textData, apiKey) {
//     const response = await fetch("https://api.deepseek.com/chat/completions", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         "Authorization": `Bearer ${apiKey}`
//       },
//       body: JSON.stringify({
//         model: "deepseek-chat",
//         messages: [
//           { role: "system", content: SCRAPER_SYSTEM_PROMPT },
//           { role: "user", content: `Analyze this text and extract the university data completely:\n\n[RAW DATA TEXT]:\n${textData.substring(0, 25000)}` }
//         ],
//         response_format: { type: "json_object" }, // Forces pure JSON output
//         temperature: 0.1,
//         max_tokens: 2048
//       })
//     });

//     if (!response.ok) {
//       const errorData = await response.json().catch(() => ({}));
//       throw new Error(errorData?.error?.message || `DeepSeek HTTP ${response.status}`);
//     }

//     const result = await response.json();
//     const aiText = result?.choices?.[0]?.message?.content?.trim() || "";

//     return this.parseJsonResponse(aiText);
//   },

//   // ============================================================
//   // GEMINI API CALLER (Fallback)
//   // ============================================================
//   async callGemini(textData, apiKey) {
//     const payload = {
//       system_instruction: {
//         parts: [{ text: SCRAPER_SYSTEM_PROMPT }]
//       },
//       contents: [
//         {
//           role: "user",
//           parts: [{
//             text: `Analyze this text and extract the university data completely:\n\n[RAW DATA TEXT]:\n${textData.substring(0, 25000)}`
//           }]
//         }
//       ],
//       generationConfig: {
//         temperature: 0.1,
//         maxOutputTokens: 2048,
//       }
//     };

//     let lastError = null;

//     for (const model of GEMINI_MODELS) {
//       try {
//         const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
//         const response = await fetch(url, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify(payload)
//         });

//         if (!response.ok) {
//           const errorData = await response.json().catch(() => ({}));
//           throw new Error(errorData?.error?.message || `HTTP ${response.status}`);
//         }

//         const result = await response.json();
//         let aiText = result?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
//         console.log(`✅ Gemini model used: ${model}`);
//         return this.parseJsonResponse(aiText);
//       } catch (err) {
//         console.warn(`⚠️ Gemini model "${model}" failed: ${err.message}`);
//         lastError = err;
//       }
//     }

//     throw new Error(`All Gemini models failed. Last error: ${lastError?.message}`);
//   },

//   // ============================================================
//   // SHARED JSON PARSER
//   // ============================================================
//   parseJsonResponse(aiText) {
//     // Strip markdown code fences if present
//     aiText = aiText
//       .replace(/^```json\s*/i, "")
//       .replace(/^```\s*/i, "")
//       .replace(/\s*```$/i, "")
//       .trim();

//     // Extract JSON object if there's surrounding text
//     if (aiText.includes("{")) {
//       aiText = aiText.substring(
//         aiText.indexOf("{"),
//         aiText.lastIndexOf("}") + 1
//       );
//     }

//     try {
//       return JSON.parse(aiText);
//     } catch (parseError) {
//       console.error("JSON Parse Failed — Raw AI output:", aiText);
//       throw new Error("AI returned malformed JSON. Try shortening or simplifying the input text.");
//     }
//   }
// };