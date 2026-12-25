GLOCK & PERFECTION — BLEE AI CHATBOT

FILES
- index.html: your full existing website with the Blee chat widget added.
- netlify/functions/blee-chat.mjs: secure Groq API proxy (API key stays server-side).
- netlify.toml: tells Netlify where the function lives.

SETUP
1. Keep this folder structure when uploading/deploying the site to Netlify. Put index.html at the site root. Keep the netlify folder and netlify.toml beside it.
2. Create a Groq API key at https://console.groq.com/keys .
3. In Netlify, open your site > Project configuration > Environment variables. Add GROQ_API_KEY with your Groq key. Ensure it is available to Functions. Do not put the key in HTML, JavaScript, Git, or a public file.
4. Trigger a new deploy after adding the variable.
5. Open the deployed site and test the Blee chat bubble in the lower-right corner.

NOTES
- The browser talks only to /.netlify/functions/blee-chat. The Groq key is used only by the Netlify function.
- Blee streams its answer as it is generated.
- Groq's free tier has usage/rate limits and may change; check Groq's current limits and pricing. If the free quota is exhausted, Blee may temporarily stop responding until usage resets or the account is upgraded.
- This implementation keeps chat history in the open browser tab only. It is not saved to a database.
- The Netlify function validates request size and message roles, but a public chatbot can still be abused. Before promoting the site widely, consider adding durable per-IP rate limiting or a CAPTCHA.
