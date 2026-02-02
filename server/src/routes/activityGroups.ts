import { Router } from 'express'
import prisma from '../prisma'

const router = Router()

// Create Group
router.post('/', async (req, res) => {
  try {
    const { title, description } = req.body
    if (!title) {
      return res.status(400).json({ error: 'Title is required' })
    }
    const group = await prisma.activityGroup.create({
      data: {
        title,
        description,
      },
    })
    res.json(group)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Failed to create group' })
  }
})

// List Groups
router.get('/', async (req, res) => {
  try {
    const { search } = req.query
    const where: any = { isDeleted: false }

    if (search) {
      where.OR = [
        { title: { contains: String(search) } },
        { description: { contains: String(search) } },
      ]
    }

    const groups = await prisma.activityGroup.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    })
    res.json(groups)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Failed to fetch groups' })
  }
})

// Get Group Details
router.get('/:id', async (req, res) => {
  try {
    const group = await prisma.activityGroup.findFirst({
      where: { id: req.params.id, isDeleted: false },
    })
    if (!group) return res.status(404).json({ error: 'Group not found' })
    res.json(group)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Failed to fetch group' })
  }
})

// Get Entries by Group
router.get('/:id/entries', async (req, res) => {
  try {
    const { id } = req.params
    const { from, to, tags, labels } = req.query

    const where: any = { groupId: id, isDeleted: false }

    if (from || to) {
      where.createdAt = {}
      if (from) where.createdAt.gte = new Date(String(from))
      if (to) where.createdAt.lte = new Date(String(to))
    }

    if (tags) {
      const tagList = String(tags).split(',')
      where.tags = { some: { tag: { in: tagList } } }
    }

    if (labels) {
      const labelList = String(labels).split(',')
      where.labels = { some: { label: { in: labelList } } }
    }

    const entries = await prisma.activityEntry.findMany({
      where,
      include: {
        labels: true,
        tags: true,
        references: true,
      },
      orderBy: { createdAt: 'desc' },
    })
    res.json(entries)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Failed to fetch group entries' })
  }
})

export default router
