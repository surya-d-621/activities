"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = __importDefault(require("../prisma"));
const router = (0, express_1.Router)();
// Create Group
router.post('/', async (req, res) => {
    try {
        const { title, description } = req.body;
        if (!title) {
            return res.status(400).json({ error: 'Title is required' });
        }
        const group = await prisma_1.default.activityGroup.create({
            data: {
                title,
                description,
            },
        });
        res.json(group);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create group' });
    }
});
// List Groups
router.get('/', async (req, res) => {
    try {
        const { search } = req.query;
        const where = { isDeleted: false };
        if (search) {
            where.OR = [
                { title: { contains: String(search) } },
                { description: { contains: String(search) } },
            ];
        }
        const groups = await prisma_1.default.activityGroup.findMany({
            where,
            orderBy: { createdAt: 'desc' },
        });
        res.json(groups);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch groups' });
    }
});
// Get Group Details
router.get('/:id', async (req, res) => {
    try {
        const group = await prisma_1.default.activityGroup.findFirst({
            where: { id: req.params.id, isDeleted: false },
        });
        if (!group)
            return res.status(404).json({ error: 'Group not found' });
        res.json(group);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch group' });
    }
});
// Get Entries by Group
router.get('/:id/entries', async (req, res) => {
    try {
        const { id } = req.params;
        const { from, to, tags, labels } = req.query;
        const where = { groupId: id, isDeleted: false };
        if (from || to) {
            where.createdAt = {};
            if (from)
                where.createdAt.gte = new Date(String(from));
            if (to)
                where.createdAt.lte = new Date(String(to));
        }
        if (tags) {
            const tagList = String(tags).split(',');
            where.tags = { some: { tag: { in: tagList } } };
        }
        if (labels) {
            const labelList = String(labels).split(',');
            where.labels = { some: { label: { in: labelList } } };
        }
        const entries = await prisma_1.default.activityEntry.findMany({
            where,
            include: {
                labels: true,
                tags: true,
                references: true,
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json(entries);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch group entries' });
    }
});
exports.default = router;
