---
name: ai-ecommerce-architect
description: Architectural skill for building AI product recommendation engines, semantic natural language search query parsers, and interactive AI shopping chatbots.
---

# AI E-Commerce Architectural Skill

## 🧠 Core AI Integration Patterns

### 1. Intent Search Parser Pattern
Translates natural language buyer prompts into structured database query criteria:
- Prompt: *"I need noise cancelling headphones under $300 for gym"*
- Output: `{ category: "audio", priceMax: 300, tags: ["ANC", "wireless", "water-resistant"] }`

### 2. AI Product Review Insights
Distills raw buyer reviews into 3 key JSON fields:
- `aiSummary`: One sentence core takeaway
- `aiPros`: Top 3 praised features
- `aiCons`: Keep-in-mind buyer warnings

### 3. Interactive Floating AI Shopping Assistant
- Slide-over chat widget maintaining session context
- Instant product recommendations rendered inline with clickable links
