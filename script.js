document.addEventListener('DOMContentLoaded', () => {
    const searchBtn = document.getElementById('searchBtn');
    const randomBtn = document.getElementById('randomBtn');
    const objectInput = document.getElementById('objectInput');
    const loadingDiv = document.getElementById('loading');
    const resultDiv = document.getElementById('result');
    const notFoundDiv = document.getElementById('notFound');
    const errorDiv = document.getElementById('error');
    const objectNameSpan = document.getElementById('objectName');
    const historyText = document.getElementById('historyText');
    const factsText = document.getElementById('factsText');
    const impactText = document.getElementById('impactText');
    const wikiLink = document.getElementById('wikiLink');
    const speakBtn = document.getElementById('speakBtn');
    const searchedTermSpan = document.getElementById('searchedTerm');

    const randomObjects = ["telephone", "bicycle", "compass", "clock", "paper", "camera", "microwave", "refrigerator", "television", "radio", "lightbulb", "airplane", "printing press", "wheel", "glasses", "umbrella", "scissors", "toothbrush"];

    // Smart text splitter - tries to divide Wikipedia text into three sections
    function splitIntoSections(text, objectName) {
        const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
        
        let history = [];
        let facts = [];
        let impact = [];
        
        // Keywords for each category
        const historyKeywords = ['invent', 'create', 'origin', 'first', 'century', 'ancient', 'developed', 'designed', '公元前', '发明', '起源'];
        const factKeywords = ['interestingly', 'surprisingly', 'interestingly', 'did you know', 'only', 'first ever', 'fun fact', 'actually', 'believe it or not'];
        const impactKeywords = ['impact', 'influence', 'change', 'revolutionize', 'transform', 'important', 'significant', 'world', 'society', 'essential', 'everyday'];
        
        for (let sentence of sentences) {
            sentence = sentence.trim();
            if (sentence.length < 20) continue;
            
            const lower = sentence.toLowerCase();
            
            // Check if sentence belongs to a category
            if (impactKeywords.some(k => lower.includes(k))) {
                impact.push(sentence);
            } 
            else if (factKeywords.some(k => lower.includes(k))) {
                facts.push(sentence);
            }
            else if (historyKeywords.some(k => lower.includes(k))) {
                history.push(sentence);
            }
            else {
                // Default: first 40% of text to history, middle 30% to facts, last 30% to impact
                const index = sentences.indexOf(sentence);
                const total = sentences.length;
                if (index < total * 0.4) history.push(sentence);
                else if (index < total * 0.7) facts.push(sentence);
                else impact.push(sentence);
            }
        }
        
        // If no impact found, generate a default impact statement
        if (impact.length === 0) {
            impact = [`The ${objectName} is an important part of everyday life that many people use without thinking about its history. Understanding everyday objects connects us to human innovation and creativity.`];
        }
        
        // If no facts found, generate interesting facts based on object
        if (facts.length === 0) {
            facts = [`The ${objectName} has evolved significantly over time. Every culture has contributed to the development of everyday objects like the ${objectName}.`];
        }
        
        // If no history found, use first sentences
        if (history.length === 0 && sentences.length > 0) {
            history = [sentences[0]];
        }
        
        return {
            history: history.join(' ') || "No detailed history available for this object.",
            facts: facts.join(' ') || "No specific facts found. Try searching another object!",
            impact: impact.join(' ') || "Every invention changes how we live. This object is no exception."
        };
    }

    async function searchWikipedia(query) {
        if (!query || query.trim() === "") {
            alert("Please enter an object name 📜");
            return;
        }
        
        query = query.trim();
        
        resultDiv.classList.add('hidden');
        notFoundDiv.classList.add('hidden');
        errorDiv.classList.add('hidden');
        loadingDiv.classList.remove('hidden');
        speakBtn.classList.add('hidden');

        try {
            const apiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`;
            const response = await fetch(apiUrl);
            
            if (!response.ok) {
                if (response.status === 404) {
                    searchedTermSpan.textContent = query;
                    notFoundDiv.classList.remove('hidden');
                } else {
                    errorDiv.classList.remove('hidden');
                }
                loadingDiv.classList.add('hidden');
                return;
            }
            
            const data = await response.json();
            
            if (!data.extract || data.extract.length < 30) {
                searchedTermSpan.textContent = query;
                notFoundDiv.classList.remove('hidden');
                loadingDiv.classList.add('hidden');
                return;
            }
            
            // Display object name
            objectNameSpan.textContent = data.title;
            
            // Split the text into three sections
            const sections = splitIntoSections(data.extract, data.title);
            historyText.textContent = sections.history;
            factsText.textContent = sections.facts;
            impactText.textContent = sections.impact;
            
            wikiLink.href = data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(query)}`;
            
            resultDiv.classList.remove('hidden');
            speakBtn.classList.remove('hidden');
            
        } catch (error) {
            console.error("API Error:", error);
            errorDiv.classList.remove('hidden');
        } finally {
            loadingDiv.classList.add('hidden');
        }
        
        objectInput.value = "";
    }

    // Read Aloud function
    function speakSummary() {
        const text = `${objectNameSpan.textContent}. History: ${historyText.textContent} Facts: ${factsText.textContent} Impact: ${impactText.textContent}`;
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = 0.85;
        window.speechSynthesis.speak(utterance);
    }

    // Event Listeners
    searchBtn.addEventListener('click', () => searchWikipedia(objectInput.value));
    randomBtn.addEventListener('click', () => {
        const randomIndex = Math.floor(Math.random() * randomObjects.length);
        searchWikipedia(randomObjects[randomIndex]);
    });
    speakBtn.addEventListener('click', speakSummary);
    objectInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchWikipedia(objectInput.value);
    });
});