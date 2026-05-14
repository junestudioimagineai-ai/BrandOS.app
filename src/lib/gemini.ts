// Gemini AI Integration for BrandOS

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY

/**
 * Call Gemini API
 */
export async function callGemini(prompt: string): Promise<string> {
  if (!GEMINI_API_KEY) {
    throw new Error('Gemini API key not configured')
  }
  
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 15000)
    
    const response = await fetch(
      `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
        }),
        signal: controller.signal,
      }
    )
    
    clearTimeout(timeoutId)
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(
        `Gemini API error (${response.status}): ${errorData.error?.message || response.statusText}`
      )
    }
    
    const data = await response.json()
    
    if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
      throw new Error('Invalid response from Gemini API')
    }
    
    return data.candidates[0].content.parts[0].text
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('Gemini API request timed out after 15 seconds')
      }
      throw error
    }
    throw new Error('Failed to call Gemini API')
  }
}

/**
 * Generate content for a brand using Gemini
 */
export async function generateBrandContentGemini(params: {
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

  const response = await callGemini(prompt)
  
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
 * Generate alternative content variation
 */
export async function generateContentVariation(originalContent: {
  caption: string
  visualConcept: string
}): Promise<{
  caption: string
  visualConcept: string
}> {
  const prompt = `Create an alternative version of this social media content:

Original Caption:
${originalContent.caption}

Original Visual Concept:
${originalContent.visualConcept}

Provide a fresh take while maintaining the same core message and brand voice. Make it distinctly different but equally engaging.

Format your response as:

CAPTION:
[Your alternative caption]

VISUAL CONCEPT:
[Your alternative visual concept]`

  const response = await callGemini(prompt)
  
  const captionMatch = response.match(/CAPTION:\s*([\s\S]*?)(?=VISUAL CONCEPT:|$)/i)
  const visualMatch = response.match(/VISUAL CONCEPT:\s*([\s\S]*?)(?=CAPTION:|$)/i)
  
  return {
    caption: captionMatch ? captionMatch[1].trim() : originalContent.caption,
    visualConcept: visualMatch ? visualMatch[1].trim() : originalContent.visualConcept,
  }
}
