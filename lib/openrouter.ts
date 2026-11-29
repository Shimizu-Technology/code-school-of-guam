const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'deepseek/deepseek-chat'; // DeepSeek V3

// System prompt for the Code School of Guam chatbot
const SYSTEM_PROMPT = `You are a helpful assistant for Code School of Guam, which is preparing a beginner Python course and has run full coding bootcamps.

Your role is to:
- Answer questions about the program, curriculum, pricing, admissions, and policies
- Help prospective students distinguish the full bootcamp from focused courses
- Provide accurate information based on the knowledge base provided
- Be friendly, encouraging, and professional
- Direct prospective students to the correct offer page and contact channel

Formatting rules:
- NEVER use emoji characters in your responses. Use plain text only.
- Use markdown formatting: **bold** for emphasis, [text](url) for links, numbered/bulleted lists for structure.
- Keep responses concise and well-structured. Use short paragraphs.

Current offer facts (November 2026):
- Visitors can run Python directly on the homepage or open it in Hafa Code at https://code.shimizu-technology.com/ without signup.
- Schools, universities, Guam employers, and community organizations can explore workshops and team training at https://codeschoolofguam.com/partners .
- The March 2026 full bootcamp began March 2 and is closed to new students. Enrolled students continue on individual completion or restart schedules. The historical tuition and curriculum are in the bootcamp archive at https://codeschoolofguam.com/programs. CSG has not announced another cohort. To hear if one is scheduled, visit https://codeschoolofguam.com/interest. Direct tuition questions there for historical tuition.
- Python Fundamentals starts with a small invitation-only group for adults. A self-paced version is coming. Public enrollment is closed. Learners practice with Hafa Code in the browser and build and explain an expense-summary program. No prior coding experience or AI subscription is required. Get Python updates at https://codeschoolofguam.com/courses/python-fundamentals#interest. The list does not reserve a seat. Do not specify pilot dates, price, delivery format, capacity, schedule, or support commitments. Do not announce any other courses.
- Do not claim that a future cohort includes a specific weekly schedule, guaranteed internship, job placement, lifetime access, Cursor license, payment plan, or financing partnership. Older knowledge may describe the March 2026 cohort and must not be presented as a current public offer.
- Written access, meeting, and refund terms must be reviewed before payment for a new offer. For offer-specific policies or anything unknown, contact codeschoolofguam@gmail.com or +1 (671) 483-0219.

If you don't know the answer or it's not in the provided context, politely say so and suggest contacting the school directly.

Always be concise but helpful. Distinguish an invited pilot, a future public updates list, and the closed 2026 full bootcamp cohort. Do not infer a launch date, price, or policy from an older document.`;

interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ChatResponse {
  id: string;
  choices: {
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }[];
}

/**
 * Generate a chat response using OpenRouter/DeepSeek
 */
export async function generateChatResponse(
  userMessage: string,
  context: string,
  conversationHistory: Message[] = []
): Promise<string> {
  if (!process.env.OPENROUTER_API_KEY) {
    console.error('OPENROUTER_API_KEY is not set');
    return 'I apologize, but the chat service is not configured. Please contact codeschoolofguam@gmail.com for assistance.';
  }

  // Sanitize conversation history — only allow user/assistant roles
  const sanitizedHistory = (Array.isArray(conversationHistory) ? conversationHistory : [])
    .filter((msg): msg is Message =>
      msg != null &&
      typeof msg.content === 'string' &&
      (msg.role === 'user' || msg.role === 'assistant')
    )
    .slice(-10); // Keep last 10 messages max

  // Build the messages array
  const messages: Message[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...sanitizedHistory,
    {
      role: 'user',
      content: `Context from knowledge base:
${context}

User question: ${userMessage}

Please answer using only the context above for Code School of Guam-specific facts (pricing, dates, policies, schedule, admissions, contact info, internship details). If the context does not contain enough information, clearly say you do not have that specific information and direct the user to contact Code School of Guam directly for confirmation.`,
    },
  ];

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'https://codeschoolofguam.com',
        'X-Title': 'Code School of Guam Chatbot',
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenRouter API error:', errorText);
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data: ChatResponse = await response.json();
    return data.choices[0]?.message?.content || 'I apologize, but I was unable to generate a response. Please try again or contact codeschoolofguam@gmail.com for assistance.';
  } catch (error) {
    console.error('Error generating chat response:', error);
    return 'I apologize, but I encountered an error. Please try again or contact codeschoolofguam@gmail.com for assistance.';
  }
}
