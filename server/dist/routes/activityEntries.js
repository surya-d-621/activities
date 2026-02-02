"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = __importDefault(require("../prisma"));
const router = (0, express_1.Router)();
// Create Entry
router.post('/', async (req, res) => {
    try {
        const { groupId, title, description, labels, tags, occurredAt } = req.body;
        if (!groupId || !title) {
            return res.status(400).json({ error: 'GroupId and Title are required' });
        }
        const entry = await prisma_1.default.activityEntry.create({
            data: {
                groupId,
                title,
                description,
                occurredAt: occurredAt ? new Date(occurredAt) : null,
                labels: {
                    create: labels?.map((l) => ({ label: l })) || [],
                },
                tags: {
                    create: tags?.map((t) => ({ tag: t })) || [],
                },
                // References handling would parse description or use explicit field
                // For now assuming references are handled in frontend logic or description
                // If specific reference input is provided:
                // references: { create: ... }
            },
            include: {
                labels: true,
                tags: true,
            },
        });
        res.json(entry);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create entry' });
    }
});
// List / Search all entries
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
        const entries = await prisma_1.default.activityEntry.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            take: 20, // Limit results for autocomplete
        });
        res.json(entries);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to search entries' });
    }
});
// Update Entry
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, labels, tags, occurredAt } = req.body;
        // Transaction to update scalar fields and relationships
        const updatedEntry = await prisma_1.default.$transaction(async (tx) => {
            // 1. Update basic fields
            await tx.activityEntry.update({
                where: { id },
                data: {
                    title,
                    description,
                    occurredAt: occurredAt ? new Date(occurredAt) : undefined,
                },
            });
            // 2. Update labels (delete all and recreate for simplicity, or diffing)
            // Simpler approach: Delete all for this entry and add new
            if (labels) {
                await tx.activityLabel.deleteMany({ where: { entryId: id } });
                await tx.activityLabel.createMany({
                    data: labels.map((l) => ({ entryId: id, label: l })),
                });
            }
            // 3. Update tags
            if (tags) {
                await tx.activityTag.deleteMany({ where: { entryId: id } });
                await tx.activityTag.createMany({
                    data: tags.map((t) => ({ entryId: id, tag: t })),
                });
            }
            return tx.activityEntry.findUnique({
                where: { id },
                include: { labels: true, tags: true, references: true },
            });
        });
        res.json(updatedEntry);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update entry' });
    }
});
// Delete Entry (Soft Delete)
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await prisma_1.default.activityEntry.update({
            where: { id },
            data: { isDeleted: true },
        });
        res.json({ message: 'Entry deleted' });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to delete entry' });
    }
});
exports.default = router;
