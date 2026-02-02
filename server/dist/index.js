"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const activityGroups_1 = __importDefault(require("./routes/activityGroups"));
const activityEntries_1 = __importDefault(require("./routes/activityEntries"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Routes
app.use('/api/activity-groups', activityGroups_1.default);
app.use('/api/activity-entries', activityEntries_1.default);
app.get('/', (req, res) => {
    res.send('Activity Log API is running');
});
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
