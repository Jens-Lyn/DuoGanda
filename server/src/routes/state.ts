import { Router } from 'express'

import { getStateWithRegen } from '../lib/hearts'

export const stateRouter = Router()

// GET /api/v1/state — current user state (XP, hearts, streak)
stateRouter.get('/', async (_req, res) => {
  try {
    const state = await getStateWithRegen()
    res.json({ data: state })
  } catch (error) {
    console.error('Error fetching state:', error)
    res.status(500).json({ error: 'Failed to fetch state', code: 'INTERNAL_ERROR' })
  }
})
