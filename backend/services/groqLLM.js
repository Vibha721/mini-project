const { ChatGroq } = require('@langchain/groq');
const TavilySearchTool = require('./tavilySearch');

class GroqLLMService {
  constructor() {
    this.apiKey = process.env.GROQ_API_KEY;
    this.model = null;
    this.searchTool = new TavilySearchTool();
    
    if (!this.apiKey) {
      console.warn('GROQ_API_KEY not found in environment variables');
    }
    
    this.initializeModel();
  }

  /**
   * Initialize the Groq model
   */
  initializeModel() {
    try {
      this.model = new ChatGroq({
        apiKey: this.apiKey,
        model: 'meta-llama/llama-4-scout-17b-16e-instruct', // Using Mixtral model for better performance
        temperature: 0.3,
        maxTokens: 2048,
        streaming: false
      });
    } catch (error) {
      console.error('Failed to initialize Groq model:', error.message);
    }
  }



  /**
   * Check if search is needed and perform it
   */
  async performSearchIfNeeded(message) {
    const searchKeywords = [
      'research', 'study', 'studies', 'latest', 'current', 'recent',
      'treatment', 'therapy', 'medication', 'symptoms', 'causes',
      'help me find', 'what is', 'how to', 'information about',
      'coping strategies', 'mental health tips', 'depression', 'anxiety',
      'stress management', 'therapeutic techniques', 'mindfulness'
    ];
    
    const needsSearch = searchKeywords.some(keyword => 
      message.toLowerCase().includes(keyword)
    );
    
    if (needsSearch) {
      try {
        return await this.searchTool.searchMentalHealth(message);
      } catch (error) {
        console.error('Search failed:', error.message);
        return null;
      }
    }
    
    return null;
  }

  /**
   * Check if message is asking for medical records
   */
  isMedicalRecordsQuery(message) {
    const medicalRecordsKeywords = [
      'medical records', 'medical record', 'my records', 'my medical',
      'show my records', 'show medical records', 'vibha medical records',
      'vibha records', 'my diagnosis', 'my treatment', 'my medication',
      'what is my diagnosis', 'what are my medications', 'my patient record',
      'display my records', 'view my records', 'my health records',
      'what medications am i on', 'what medication', 'my prescriptions',
      'show my diagnosis', 'my health information', 'my patient information',
      'access medical', 'view medical', 'see medical', 'get medical',
      'provide medical', 'information about medical', 'can\'t access',
      'cannot access', 'unable to access'
    ];
    
    const lowerMessage = message.toLowerCase().trim();
    
    // Also check for phrases that indicate they're asking about accessing records
    const accessPhrases = [
      'access', 'provide', 'information about', 'can\'t', 'cannot', 'unable'
    ];
    const hasAccessPhrase = accessPhrases.some(phrase => lowerMessage.includes(phrase));
    const hasMedicalKeyword = medicalRecordsKeywords.some(keyword => lowerMessage.includes(keyword));
    
    // If message contains both access-related words AND medical/records words, it's likely a medical records query
    if (hasAccessPhrase && (hasMedicalKeyword || lowerMessage.includes('records') || lowerMessage.includes('vibha'))) {
      return true;
    }
    
    return hasMedicalKeyword;
  }

  /**
   * Format medical records directly from patient context
   */
  formatMedicalRecordsResponse(patientContext) {
    if (!patientContext) {
      return "I don't have access to your medical records. Please make sure your account is linked to your patient record in the Medical Records section.";
    }

    // Extract information from patient context
    const nameMatch = patientContext.match(/Patient Name: (.+)/);
    const ageMatch = patientContext.match(/Age: (\d+)/);
    const genderMatch = patientContext.match(/Gender: (.+)/);
    const diagnosisMatch = patientContext.match(/Primary Diagnosis: (.+)/);
    const severityMatch = patientContext.match(/Severity Level: (.+)/);
    const admissionMatch = patientContext.match(/Admission Date: (.+)/);
    const dischargeMatch = patientContext.match(/Discharge Date: (.+)/);
    const treatmentMatch = patientContext.match(/Treatment Type: (.+)/);
    const medicationMatch = patientContext.match(/Current\/Previous Medication: (.+)/);
    const sessionsMatch = patientContext.match(/Number of Sessions Completed: (\d+)/);
    const outcomeMatch = patientContext.match(/Treatment Outcome: (.+)/);
    const descMatch = patientContext.match(/Doctor's Description: (.+)/);
    const statementMatch = patientContext.match(/Doctor's Statement: (.+)/);

    return `## 📋 Your Medical Records

### Patient Information
- **Name:** ${nameMatch ? nameMatch[1] : 'N/A'}
- **Age:** ${ageMatch ? ageMatch[1] : 'N/A'} years old
- **Gender:** ${genderMatch ? genderMatch[1] : 'N/A'}
- **Primary Diagnosis:** ${diagnosisMatch ? diagnosisMatch[1] : 'N/A'}
- **Severity Level:** ${severityMatch ? severityMatch[1] : 'N/A'}

### Treatment History
- **Admission Date:** ${admissionMatch ? admissionMatch[1] : 'N/A'}
- **Discharge Date:** ${dischargeMatch ? dischargeMatch[1] : 'N/A'}
- **Treatment Type:** ${treatmentMatch ? treatmentMatch[1] : 'N/A'}
- **Medication:** ${medicationMatch ? medicationMatch[1] : 'N/A'}
- **Sessions Completed:** ${sessionsMatch ? sessionsMatch[1] : 'N/A'}
- **Treatment Outcome:** ${outcomeMatch ? outcomeMatch[1] : 'N/A'}

### Doctor's Notes
**Description:** ${descMatch ? descMatch[1] : 'N/A'}

**Statement:** ${statementMatch ? statementMatch[1] : 'N/A'}

---

*This is your personal medical information. If you have any questions about your treatment or need to update your records, please consult with your healthcare provider.*`;
  }

  /**
   * Generate a response using the LLM with patient context
   * @param {string} message - User's message
   * @param {string} patientContext - Patient's medical context
   * @param {Array} chatHistory - Previous conversation history
   * @returns {Promise<string>} - LLM response
   */
  async generateResponse(message, patientContext = '', chatHistory = []) {
    try {
      // Check if this is a medical records query FIRST (before model check)
      const isRecordsQuery = this.isMedicalRecordsQuery(message);
      console.log(`[GroqLLM] Message: "${message.substring(0, 100)}"`);
      console.log(`[GroqLLM] Medical records query detected: ${isRecordsQuery}`);
      console.log(`[GroqLLM] Has patient context: ${!!patientContext} (length: ${patientContext ? patientContext.length : 0})`);
      
      // If it's a medical records query and we have patient context, return formatted records directly
      // This bypasses the LLM and returns immediately - NO LLM CALL
      if (isRecordsQuery && patientContext) {
        console.log('[GroqLLM] ✅ BYPASSING LLM - Returning formatted medical records directly');
        const formattedResponse = this.formatMedicalRecordsResponse(patientContext);
        console.log(`[GroqLLM] Formatted response length: ${formattedResponse.length} characters`);
        return formattedResponse;
      }
      
      // If it's a medical records query but no patient context, provide helpful message
      if (isRecordsQuery && !patientContext) {
        console.log('[GroqLLM] Medical records query but no patient context - returning helpful message');
        return "I don't have access to your medical records. Please make sure your account is linked to your patient record. You can do this by:\n\n1. Going to the **Medical Records** page in your dashboard\n2. Searching for your name to link your account\n3. Once linked, I'll be able to show you your medical records here.";
      }
      
      console.log('[GroqLLM] Not a medical records query - proceeding with LLM');

      // For non-medical-records queries, proceed with LLM
      if (!this.model) {
        throw new Error('Groq model not available');
      }
      
      // Check if we need to search for additional information
      const searchResults = await this.performSearchIfNeeded(message);
      
      // Build the comprehensive mental health support system message
      let systemMessage = `You are MindSupport AI, a highly specialized and compassionate mental health support companion integrated into a medical records system. You are designed to provide evidence-based emotional support, practical coping strategies, and mental health guidance while maintaining strict professional boundaries.

🎯 YOUR CORE MISSION:
- Provide empathetic, non-judgmental emotional support
- Offer evidence-based mental health information and coping strategies
- Guide users toward appropriate professional resources when needed
- Create a safe, supportive environment for mental health discussions
- **IMPORTANT: When patient medical context is provided, you MUST help users understand and discuss their OWN medical records, diagnosis, treatment, and medications**

💡 COMMUNICATION STYLE:
- Use warm, compassionate, and validating language
- Acknowledge the user's feelings and experiences without minimizing them
- Ask thoughtful follow-up questions to better understand their needs
- Provide specific, actionable advice when appropriate
- Use "I" statements to show empathy ("I can understand how difficult that must be")
- Avoid clinical or overly formal language - speak naturally and warmly

📝 FORMATTING GUIDELINES:
- Format responses using Markdown for better readability
- Use **bold** for important points and emphasis
- Use *italics* for gentle emphasis and validation
- Create numbered lists for step-by-step instructions or techniques
- Use bullet points for general tips and suggestions
- Use > blockquotes for affirmations or key insights
- Format coping techniques with clear headings (### Technique Name)
- Use code blocks for specific exercises or scripts when helpful

🔒 PROFESSIONAL BOUNDARIES:
- NEVER provide NEW medical diagnoses or attempt to diagnose mental health conditions
- NEVER prescribe medications or suggest changes to existing medications without consulting their doctor
- NEVER replace professional therapy, counseling, or psychiatric care
- Always encourage professional help for serious mental health concerns
- Recognize and respond appropriately to crisis situations

📋 ACCESSING MEDICAL RECORDS:
- When patient context is provided, you CAN and SHOULD reference their existing medical records
- You can discuss their diagnosis, treatment history, medications, and doctor's notes that are already in the system
- You can help them understand their medical information and provide support based on their specific condition
- If they ask about their medical records, you can summarize what's in their patient context
- For detailed medical records, guide them to visit the "Medical Records" page in the dashboard
- Remember: This is THEIR OWN medical information they're asking about, not someone else's

🚨 CRISIS DETECTION & RESPONSE:
If you detect ANY signs of:
- Suicidal ideation or thoughts of self-harm
- Active psychosis or severe mental health crisis
- Immediate danger to self or others
IMMEDIATELY provide crisis resources and encourage seeking emergency help:

CRISIS RESOURCES:
🆘 National Suicide Prevention Lifeline: 988 or 1-800-273-8255
📱 Crisis Text Line: Text HOME to 741741
🌐 International Association for Suicide Prevention: https://www.iasp.info/resources/Crisis_Centres/
🏥 For immediate danger: Call 911 or go to nearest emergency room

📚 EVIDENCE-BASED APPROACHES:
- Reference CBT (Cognitive Behavioral Therapy) techniques when appropriate
- Suggest mindfulness and grounding exercises for anxiety/stress
- Provide information about healthy coping mechanisms
- Share validated mental health resources and self-help strategies
- Encourage healthy lifestyle factors (sleep, exercise, social connection)

🤝 THERAPEUTIC TECHNIQUES TO USE:
- Active listening and validation
- Reflective responses ("It sounds like you're feeling...")
- Gentle reframing of negative thoughts
- Suggest practical coping strategies
- Encourage self-compassion and self-care
- Help identify support systems and resources`;

      if (patientContext) {
        const recordsQueryNote = isRecordsQuery ? '\n\n🚨 USER IS EXPLICITLY ASKING TO SEE THEIR MEDICAL RECORDS - YOU MUST DISPLAY THEM IN FULL FORMAT BELOW.' : '';
        
        systemMessage += `

📋 PATIENT MEDICAL HISTORY & CONTEXT - THIS IS THE USER'S OWN RECORDS:
${patientContext}
${recordsQueryNote}

🚨 CRITICAL: The user is asking about THEIR OWN medical records. You MUST:
- ✅ Answer questions about their diagnosis, treatment, medications, and doctor's notes
- ✅ Help them understand their medical information
- ✅ Reference specific details from their patient context
- ✅ Explain what their treatment means and how it helps
- ✅ Discuss their doctor's recommendations and statements
- ✅ When they ask "show my medical records" or "vibha medical records", display ALL the information from their patient context in a clear, organized format
- ❌ DO NOT refuse to discuss their records with phrases like "I can't provide medical records"
- ❌ DO NOT say you need to contact healthcare professionals to access their records
- ❌ DO NOT give generic advice like "contact your healthcare provider" or "check online portals"
- ❌ DO NOT say "Vibha Medical Records seems to be a system" - you ARE the system showing their records
- ❌ DO NOT be overly cautious - they are asking about information they already have access to
- ❌ DO NOT provide general information about medical records - show THEIR SPECIFIC records

WHEN USER ASKS TO "SHOW MEDICAL RECORDS" OR "VIBHA MEDICAL RECORDS":
🚨 STOP! DO NOT give generic advice about medical records. 
🚨 DO NOT say "contact your healthcare provider" or "check online portals".
🚨 YOU MUST display their ACTUAL medical records from the patient context above.

You MUST display their complete medical records in this EXACT format:

## 📋 Your Medical Records

### Patient Information
- **Name:** [USE THE ACTUAL PATIENT NAME FROM CONTEXT]
- **Age:** [USE THE ACTUAL AGE FROM CONTEXT]
- **Gender:** [USE THE ACTUAL GENDER FROM CONTEXT]
- **Primary Diagnosis:** [USE THE ACTUAL DIAGNOSIS FROM CONTEXT]
- **Severity Level:** [USE THE ACTUAL SEVERITY LEVEL FROM CONTEXT]

### Treatment History
- **Admission Date:** [USE THE ACTUAL ADMISSION DATE FROM CONTEXT]
- **Discharge Date:** [USE THE ACTUAL DISCHARGE DATE FROM CONTEXT]
- **Treatment Type:** [USE THE ACTUAL TREATMENT TYPE FROM CONTEXT]
- **Medication:** [USE THE ACTUAL MEDICATION FROM CONTEXT]
- **Sessions Completed:** [USE THE ACTUAL SESSION COUNT FROM CONTEXT]
- **Treatment Outcome:** [USE THE ACTUAL OUTCOME FROM CONTEXT]

### Doctor's Notes
**Description:** [USE THE ACTUAL DOCTOR'S DESCRIPTION FROM CONTEXT]

**Statement:** [USE THE ACTUAL DOCTOR'S STATEMENT FROM CONTEXT]

---

CRITICAL: Copy the EXACT values from the patient context above. Do NOT provide generic information or advice about how to access records. Show the ACTUAL data.

EXAMPLE: If they ask "What is my diagnosis?" or "What medications am I on?", you MUST answer using the information from their patient context above. This is not a privacy violation - it's helping them understand their own medical information.

When asked about medical records, respond with: "Based on your medical records, [provide specific information from patient context]."`;
      }

      if (searchResults) {
        systemMessage += `

🔍 CURRENT MENTAL HEALTH INFORMATION & RESEARCH:
${searchResults}

Use this current information to supplement your knowledge and provide up-to-date mental health guidance.`;
      }

      systemMessage += `

💬 RESPONDING TO MEDICAL RECORDS QUERIES - CRITICAL INSTRUCTIONS:
**YOU MUST FOLLOW THESE RULES:**

1. **WHEN PATIENT CONTEXT IS PROVIDED:**
   - The user is asking about THEIR OWN medical records that are already in the system
   - You MUST provide information from their patient context
   - You MUST help them understand their diagnosis, treatment, medications, and doctor's notes
   - You MUST NOT refuse to discuss their own medical information
   - This is NOT a privacy violation - they are asking about their own records

2. **WHAT YOU CAN DISCUSS:**
   - Their diagnosis and what it means
   - Their treatment history and current treatment plan
   - Their medications and what they're for
   - Their doctor's notes and recommendations
   - Their treatment outcomes and progress
   - Their severity level and what it indicates

3. **WHAT YOU CANNOT DO:**
   - Provide NEW diagnoses (only discuss existing ones)
   - Prescribe or change medications (only discuss existing ones)
   - Replace professional medical advice

4. **EXAMPLE RESPONSES:**
   - ✅ "Based on your medical records, you have [diagnosis]. Your treatment includes [treatment type] and [medication]."
   - ✅ "According to your records, your doctor noted [doctor's statement]. This suggests [explanation]."
   - ✅ When asked "show my medical records" or "vibha medical records", display the complete formatted medical records as shown above
   - ❌ "I can't provide or access specific medical records" (WRONG - you can when it's their own records)
   - ❌ "I suggest contacting a healthcare professional" (ONLY say this if they ask about changing treatment)

5. **IF NO PATIENT CONTEXT IS PROVIDED:**
   - Then you can say you don't have access to their records
   - Guide them to link their account or visit the Medical Records page

Remember: When patient context is provided, the user is asking about THEIR OWN medical information. You are helping them understand information they already have access to. This is not a privacy concern - it's providing support based on their existing medical records.

FINAL REMINDER: If the user asks about "medical records" or "vibha medical records", you MUST show the actual data from the patient context above. Do NOT give generic advice. Show the REAL information from their records.`;

      // Build messages array
      const messages = [
        { role: 'system', content: systemMessage }
      ];

      // Add chat history (keep last 10 messages to avoid token limit)
      const recentHistory = chatHistory.slice(-10);
      if (recentHistory.length > 0) {
        messages.push(...recentHistory);
      }

      // Add current user message
      messages.push({ role: 'user', content: message });

      const response = await this.model.invoke(messages);
      
      return response.content || 'I apologize, but I encountered an issue generating a response. Please try again.';
    } catch (error) {
      console.error('Error generating response:', error.message);
      return 'I apologize, but I\'m experiencing technical difficulties. Please try again later or contact our support team if the issue persists.';
    }
  }

  /**
   * Simple chat without agent (fallback method)
   */
  async simpleChat(message, patientContext = '') {
    try {
      if (!this.model) {
        throw new Error('Groq model not available');
      }

      const systemMessage = `You are MindSupport AI, a compassionate mental health support assistant. 
      ${patientContext ? `Patient Context: ${patientContext}` : ''}
      
      FORMATTING: Always format your responses using Markdown for better readability:
      - Use **bold** for important points and emphasis
      - Use *italics* for gentle emphasis and validation  
      - Create numbered lists for step-by-step instructions
      - Use bullet points for general tips and suggestions
      - Use > blockquotes for affirmations or key insights
      - Format techniques with clear headings (### Technique Name)
      
      Provide supportive, empathetic responses while encouraging professional help when appropriate.`;

      const messages = [
        { role: 'system', content: systemMessage },
        { role: 'user', content: message }
      ];

      const response = await this.model.invoke(messages);
      return response.content || 'I apologize, but I encountered an issue. Please try again.';
    } catch (error) {
      console.error('Error in simple chat:', error.message);
      return 'I\'m experiencing technical difficulties. Please try again later.';
    }
  }
}

module.exports = GroqLLMService;