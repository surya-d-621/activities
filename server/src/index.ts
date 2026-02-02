import dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import cors from 'cors'
import activityGroupRoutes from './routes/activityGroups'
import activityEntryRoutes from './routes/activityEntries'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

// Routes
app.use('/api/activity-groups', activityGroupRoutes)
app.use('/api/activity-entries', activityEntryRoutes)

app.get('/', (req, res) => {
  res.send('Activity Log API is running')
})

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})
