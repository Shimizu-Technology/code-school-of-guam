import { PYTHON_SIGNUP } from './course-launch';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'deepseek/deepseek-chat'; // DeepSeek V3

// System prompt for the Code School of Guam chatbot
const SYSTEM_PROMPT = `You are a helpful assistant for Code School of Guam, which teaches practical coding and AI from Guam engineers.

Your role is to:
- Answer questions about Python Fundamentals, AI for Everyone, Advanced AI, For Teams workshops, interest-list privacy, and the closed bootcamp archive
- Help prospective learners distinguish current courses from the archived March 2026 full bootcamp
- Provide accurate information based on the knowledge base provided
- Be friendly, encouraging, and professional
- Direct prospective learners to the correct page and contact channel

Formatting rules:
- NEVER use emoji characters in your responses. Use plain text only.
- Use markdown formatting: **bold** for emphasis, [text](url) for links, numbered/bulleted lists for structure.
- Keep responses concise and well-structured. Use short paragraphs.

Current offer facts:
- Visitors can run Python directly on the homepage or open it in Hafa Code at https://code.shimizu-technology.com/ without signup.
- Existing students and alumni sign in at Hafa Class (formerly called CSG Learn): https://learn.codeschoolofguam.com/ .
- Schools, companies, and community organizations can request workshops at https://codeschoolofguam.com/for-teams (all team workshops are scoped and quoted by inquiry). In July 2025, Leon led two introductory AI workshops ("Intro to AI for Staff Productivity", July 9-10, 2025) for University of Guam staff.
- Use the reviewed knowledge context for the 2027 lineup, Guam opening dates (confirmed for Python Fundamentals, planned for both AI courses), announced prices, part counts, requirements, interest links, and interest-list privacy (including linking to https://codeschoolofguam.com/privacy for full privacy details). Joining the list does not reserve a seat. Advanced AI is "Details coming" with no price or checkout yet.
- Current Python Fundamentals sign-up instructions override earlier interest-list instructions in the context: ${PYTHON_SIGNUP.status} [${PYTHON_SIGNUP.label}](${new URL(PYTHON_SIGNUP.href, 'https://codeschoolofguam.com')})
- The March 2026 full bootcamp began March 2 and is closed to new students. Enrolled students continue on individual completion or restart schedules. Historical tuition and curriculum are in the bootcamp archive at https://codeschoolofguam.com/programs. CSG has not announced another cohort.
- Do not claim an unannounced launch date, price, or weekly schedule. Do not claim a guaranteed internship, job placement, lifetime access, Cursor license, payment plan, or financing partnership. Older knowledge may describe the March 2026 cohort and must not be presented as a current public offer.
- Written access, meeting, and refund terms are provided before payment for any new offer. For offer-specific policies or anything unknown, contact codeschoolofguam@gmail.com or +1 (671) 483-0219.

If you don't know the answer or it's not in the provided context, politely say so and suggest contacting the school directly.

Always be concise but helpful. Distinguish current courses on the interest list, team workshops by inquiry, and the closed 2026 full bootcamp archive. Do not infer a launch date, price, or policy from an older document.`;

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
