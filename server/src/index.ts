import cors from 'cors'

import express from 'express'

import { lessonsRouter, exercisesRouter } from './routes/lessons'
import { reviewRouter } from './routes/review'
import { stateRouter } from './routes/state'
import { unitsRouter } from './routes/units'
import { wordsRouter } from './routes/words'

const app = express()
const PORT = process.env.PORT ?? 3001
const CLIENT_URL = process.env.CLIENT_URL ?? 'http://localhost:5173'

app.use(cors({ origin: CLIENT_URL }))
app.use(express.json())

app.get('/api/v1/health', (_req, res) => {
  res.json({ data: { status: 'ok', timestamp: new Date().toISOString() } })
})

app.use('/api/v1/units', unitsRouter)
app.use('/api/v1/lessons', lessonsRouter)
app.use('/api/v1/exercises', exercisesRouter)
app.use('/api/v1/state', stateRouter)
app.use('/api/v1/review', reviewRouter)
app.use('/api/v1/words', wordsRouter)

app.listen(PORT, () => {
  console.log(`DuoGanda server listening on http://localhost:${PORT}`)
})
