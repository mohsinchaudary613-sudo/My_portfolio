# Mohsin AI Assistant for DAE ICT

A study assistant for students of the Diploma of Associate Engineering in Information and Communication Technology.

### [Open the live assistant](https://daeictchatbot.netlify.app)

![Dark theme](theme-dark.jpg)

## What it does

- Answers questions in Roman Urdu or English
- Searches a knowledge base of course material before answering, and often names its source
- Reads photos and files (PDF, Word, text) sent with a question
- Keeps old chats in your own browser
- Has four theme choices: System, Light, Dark and Aurora

| Light | Aurora |
|---|---|
| ![Light theme](theme-light.jpg) | ![Aurora theme](theme-aurora.jpg) |

## How it works

1. The web page sends the question to an n8n workflow.
2. If there is a photo, a vision model reads it first.
3. An AI agent searches the knowledge base and writes the answer.
4. The page shows the answer.

## Built with

HTML, CSS, JavaScript, n8n and Groq.

## Run it on your computer

Download `index.html` and double-click it. Keep the internet on, because the answers come from the online workflow.

## Good to know

AI can make mistakes, so check important answers in your book. The assistant runs on a free plan, so it may ask you to wait a minute when it is busy.
