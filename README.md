# 🌦️ Mausam AI: Pakistan Weather Prediction

Predicts the next day's temperature for 15 cities in Pakistan, then saves the result and emails it to the user.

## 🎥 Demo
[Watch the demo video](https://drive.google.com/file/d/1XMkzhhmZzB0K57ZU4UL03Gu-vlRDn1Gw/view?usp=sharing)

> The n8n automation ran on a 14-day trial, so the demo shows the full workflow. The prediction API is hosted separately on Vercel.

## ✨ Features
- Next-day temperature prediction
- AI agent that runs the workflow through an MCP server
- Predictions saved to Google Docs and sent by email
- Weather-based website themes
- Rain probability and 7-day forecast from Open-Meteo

## 🛠️ Tech Stack
- **ML:** Python, pandas, scikit-learn (HistGradientBoostingRegressor), Google Colab
- **Backend:** FastAPI, Vercel
- **Automation:** n8n, MCP, Google Gemini, Google Docs, Gmail
- **Frontend:** React, built with Google AI Studio

## ⚙️ How It Works
Website → n8n webhook → AI agent → MCP server → prediction API, Google Docs and Gmail

## 🔗 Prediction API
https://weather-prediction-model-seven.vercel.app/docs

## 👩‍💻 Author
Hamna Maryam
