// Groq AI Integration for BrandOS

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY

export interface GroqMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

/**
 * Call Groq API with Llama3 70B model
 */
export async function callGroq(prompt: string): Promise<string> {
  if (!GROQ_API_KEY) {
    throw new Error('Groq API key not configured')
  }
  
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 15000)
    
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama3-70b-8192',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 1500,
        temperature: 0.8,
      }),
      signal: controller.signal,
    })
    
    clearTimeout(timeoutId)
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(
        `Groq API error (${response.status}): ${errorData.error?.message || response.statusText}`
      )
    }
    
    const data = await response.json()
    
    if (!data.choices?.[0]?.message?.content) {
      throw new Error('Invalid response from Groq API')
    }
    
    return data.choices[0].message.content
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('Groq API request timed out after 15 seconds')
      }
      throw error
    }
    throw new Error('Failed to call Groq API')
  }
}

/**
 * Generate content for a brand
 */
export async function generateBrandContent(params: {
  brandName: string
  industry: string
  toneOfVoice: string
  targetAudience: string
  platform: string
  contentType: string
  topic: string
}): Promise<{
  caption: string
  hashtags: string
  visualConcept: string
  engagementStrategy: string
  riskRating: 'Low' | 'Medium' | 'High'
}> {
  const prompt = `You are an expert brand content strategist for ${params.brandName}, a ${params.industry} brand.
Brand tone of voice: ${params.toneOfVoice}
Target audience: ${params.targetAudience}
Platform: ${params.platform}
Content type: ${params.contentType}
Topic/Brief: ${params.topic}

Generate the following with EXACTLY these labels:

CAPTION:
[Write a powerful, engaging, platform-optimized caption. Match brand tone exactly. Include emotional hook. Call to action at end.]

HASHTAGS:
[15 targeted hashtags mixing broad and niche. No spaces within hashtags.]

VISUAL CONCEPT:
[Describe the ideal image or video in detail. Include: composition, colors, mood, subjects, text overlays, style. Make it actionable for a designer or AI image generator.]

ENGAGEMENT STRATEGY:
[3 specific actions to take on ${params.platform} today:
1. What type of content to comment on
2. Which communities or hashtags to engage in
3. Best posting time and frequency this week]

RISK RATING: [Low/Medium/High]
[One sentence explaining content risk level for this brand.]`

  const response = await callGroq(prompt)
  
  // Parse the response
  const sections = {
    caption: '',
    hashtags: '',
    visualConcept: '',
    engagementStrategy: '',
    riskRating: 'Low' as 'Low' | 'Medium' | 'High',
  }
  
  const captionMatch = response.match(/CAPTION:\s*([\s\S]*?)(?=HASHTAGS:|VISUAL CONCEPT:|ENGAGEMENT STRATEGY:|RISK RATING:|$)/i)
  const hashtagsMatch = response.match(/HASHTAGS:\s*([\s\S]*?)(?=CAPTION:|VISUAL CONCEPT:|ENGAGEMENT STRATEGY:|RISK RATING:|$)/i)
  const visualMatch = response.match(/VISUAL CONCEPT:\s*([\s\S]*?)(?=CAPTION:|HASHTAGS:|ENGAGEMENT STRATEGY:|RISK RATING:|$)/i)
  const engagementMatch = response.match(/ENGAGEMENT STRATEGY:\s*([\s\S]*?)(?=CAPTION:|HASHTAGS:|VISUAL CONCEPT:|RISK RATING:|$)/i)
  const riskMatch = response.match(/RISK RATING:\s*(Low|Medium|High)[\s\S]*$/i)
  
  if (captionMatch) sections.caption = captionMatch[1].trim()
  if (hashtagsMatch) sections.hashtags = hashtagsMatch[1].trim()
  if (visualMatch) sections.visualConcept = visualMatch[1].trim()
  if (engagementMatch) sections.engagementStrategy = engagementMatch[1].trim()
  if (riskMatch) sections.riskRating = riskMatch[1] as 'Low' | 'Medium' | 'High'
  
  return sections
}

/**
 * Generate brand sync insights
 */
export async function generateBrandSync(params: {
  brandName: string
  industry: string
  toneOfVoice: string
  findings: string
}): Promise<{
  opportunities: string[]
  alert: string
  tactics: string[]
}> {
  const prompt = `Based on these industry trends: ${params.findings}
For brand ${params.brandName} in ${params.industry} industry
with tone ${params.toneOfVoice}:

Generate exactly this format:

OPPORTUNITY 1: [specific content idea]
OPPORTUNITY 2: [specific content idea]
OPPORTUNITY 3: [specific content idea]
ALERT: [one brand recommendation or warning]
TACTIC 1: [specific engagement action]
TACTIC 2: [specific engagement action]`

  const response = await callGroq(prompt)
  
  const result = {
    opportunities: [] as string[],
    alert: '',
    tactics: [] as string[],
  }
  
  const opp1 = response.match(/OPPORTUNITY 1:\s*([^\n]+)/i)
  const opp2 = response.match(/OPPORTUNITY 2:\s*([^\n]+)/i)
  const opp3 = response.match(/OPPORTUNITY 3:\s*([^\n]+)/i)
  const alert = response.match(/ALERT:\s*([^\n]+)/i)
  const tactic1 = response.match(/TACTIC 1:\s*([^\n]+)/i)
  const tactic2 = response.match(/TACTIC 2:\s*([^\n]+)/i)
  
  if (opp1) result.opportunities.push(opp1[1].trim())
  if (opp2) result.opportunities.push(opp2[1].trim())
  if (opp3) result.opportunities.push(opp3[1].trim())
  if (alert) result.alert = alert[1].trim()
  if (tactic1) result.tactics.push(tactic1[1].trim())
  if (tactic2) result.tactics.push(tactic2[1].trim())
  
  return result
}

/**
 * Generate brand AI profile
 */
export async function generateBrandAIProfile(params: {
  brandName: string
  industry: string
  toneOfVoice: string
  visionStatement?: string
  missionStatement?: string
  targetAudience?: string
}): Promise<string> {
  const prompt = `Create a comprehensive AI brand profile for ${params.brandName}.

Industry: ${params.industry}
Tone of Voice: ${params.toneOfVoice}
${params.visionStatement ? `Vision: ${params.visionStatement}` : ''}
${params.missionStatement ? `Mission: ${params.missionStatement}` : ''}
${params.targetAudience ? `Target Audience: ${params.targetAudience}` : ''}

Generate a detailed brand AI profile that includes:
1. Brand personality traits
2. Communication guidelines
3. Content themes and topics
4. Visual style preferences
5. Engagement approach
6. Do's and Don'ts for brand representation

Format it clearly with section headers.`

  return callGroq(prompt)
}
