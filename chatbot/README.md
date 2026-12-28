# Mohsin AI Assistant for DAE ICT

A study assistant for students of the Diploma of Associate Engineering in Information and Communication Technology.

### [Open the live assistant](https://daeictchatbot.netlify.app)

![Dark theme](theme-dark.jpg)

## What it does

- Answers in Roman Urdu, English or Urdu, and shows the answer while it is being written
- Searches a knowledge base of course material first, and opens the part of the source it used
- Suggests what to ask next
- Reads photos and files (PDF, Word, PowerPoint, Excel, text) sent with a question
- Shows an ayah of four surahs with its Urdu translation from a stored text
- Lets you edit a question, stop an answer, like or dislike it, and save a chat as PDF
- Keeps old chats in your own browser, with search and pins
- Can be installed like an app, and has System, Light, Dark and Aurora themes

| Light | Aurora |
|---|---|
| ![Light theme](theme-light.jpg) | ![Aurora theme](theme-aurora.jpg) |

## How it works

1. The web page sends the question to a Netlify Function.
2. If there is a photo, a vision model reads it first.
3. The function searches the knowledge base for the best passages.
4. An AI model on Groq writes the answer from them, and the page shows it.

The first version ran on an n8n workflow. This version runs without n8n.

## Built with

HTML, CSS, JavaScript, Netlify Functions and Groq.

## What is in this folder

- `index.html`: the web page
- `server/chat.mjs`: takes the question and returns the answer
- `server/search.mjs`: searches the knowledge base
- `server/feedback.mjs`: saves likes and dislikes
- `server/prompt.mjs`: the instructions for the assistant
- `server/ayat.mjs`: shows an ayah of four surahs from a stored text, so the AI never writes Quran text itself

Quran text: King Fahd Quran Complex (Indo-Pak script). Urdu translation: Maulana Fateh Muhammad Jalandhari, from Tanzil.net.

The knowledge base file is not included, so this folder shows how the project works but does not run by itself. The Groq key is kept in a private Netlify setting, never in the code.

## Good to know

AI can make mistakes, so check important answers in your book. The assistant runs on a free plan, so it may ask you to wait a minute when it is busy.
