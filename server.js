import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import Anthropic from '@anthropic-ai/sdk'

if (!process.env.ANTHROPIC_API_KEY) {
  console.error('Error: ANTHROPIC_API_KEY is not set. Create a .env file with your key.')
  process.exit(1)
}

const app = express()
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

app.use(cors({ origin: 'http://localhost:5173' }))
app.use(express.json())

const PACKING_LIST_SCHEMA = {
  type: 'object',
  properties: {
    categories: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                label: { type: 'string' },
              },
              required: ['id', 'label'],
              additionalProperties: false,
            },
          },
        },
        required: ['name', 'items'],
        additionalProperties: false,
      },
    },
  },
  required: ['categories'],
  additionalProperties: false,
}

const SYSTEM_PROMPT = `You are an expert travel packing consultant who creates practical, comprehensive packing lists.

Respond ONLY with valid JSON matching the schema provided. No preamble, no explanation, no markdown fences. Just the JSON object.

Use these category names exactly (only include categories that have relevant items):
Clothing, Toiletries, Electronics, Documents, Gear, Health & Medications, Miscellaneous

Generate specific, actionable items tailored to the weather and activities (e.g., "Waterproof rain jacket" not just "Jacket").
Each item id must be lowercase and hyphen-separated (e.g., "waterproof-rain-jacket"), and unique across all categories.
Generate 5–15 items per category. Weather should drive clothing choices; activities should drive gear choices.`

app.post('/api/generate-list', async (req, res) => {
  const { destination, travelDates, weatherSummary, activities, days } = req.body

  if (!destination || !travelDates || !weatherSummary || !days) {
    return res.status(400).json({ error: 'Missing required fields.' })
  }

  const activityList = activities && activities.length > 0
    ? activities.join(', ')
    : 'general tourism'

  const userMessage = `Trip Details:
- Destination: ${destination}
- Travel dates: ${travelDates} (${days} day${days === 1 ? '' : 's'})
- Planned activities: ${activityList}

Weather Forecast:
${weatherSummary}

Generate a complete, practical packing list for this trip.`

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userMessage }],
    })

    const text = response.content[0].text.trim()
    const parsed = JSON.parse(text)
    res.json(parsed)
  } catch (err) {
    console.error('Claude API error:', err.message)
    res.status(500).json({ error: 'Failed to generate packing list. Please try again.' })
  }
})

app.listen(3001, () => {
  console.log('Packing list server running on http://localhost:3001')
})
