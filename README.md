# last30days-trending-skill

Hybrid last-30-days trending engine for Kozzy / OpenClaw.

## Topics Supported
- **AI**
- **Agents**
- **Trading**
- **Custom1**
- **Custom2**

Each topic can:
- Pull from multiple sources
- Produce summary, insights, tasks, or raw data
- Be extended with extra sources

## Installation (via Kozzy Skill Installer)

```bash
curl -X POST http://localhost:3001/skills/install \
  -H "Content-Type: application/json" \
  -d '{"githubUrl": "rkozzy/last30days-trending-skill"}'