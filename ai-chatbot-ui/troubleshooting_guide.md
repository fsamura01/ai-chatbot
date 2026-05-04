# AI Chatbot API: Troubleshooting & Resolution Guide

This document outlines the step-by-step process we used to debug and resolve the issues with the local Express + OpenAI chatbot API.

## 1. Fixing the ES Module Error
* **The Error:** `SyntaxError: Cannot use import statement outside a module`
* **The Cause:** The `server.js` file was using ES Module `import` syntax, but `package.json` had `"type": "commonjs"`.
* **The Fix:** The code in `server.js` was refactored to use standard CommonJS `require()` syntax so it would run properly in the existing Node.js environment.

## 2. Correcting the OpenAI SDK Syntax
* **The Error:** The chatbot threw a 500 server error when a request was sent to it.
* **The Cause:** The code was attempting to use `client.responses.create({ model: "gpt-4.1-mini" })`, which is not a valid function or model in the official OpenAI SDK. 
* **The Fix:** Updated the code to use the correct v4 SDK syntax: `client.chat.completions.create()`.

## 3. Resolving Terminal `curl` Errors
* **The Error:** `URL rejected`, `'-H' is not recognized`, and JSON parsing errors in the terminal.
* **The Cause:** The user was attempting to run Unix/Mac-formatted `curl` commands (using `\` for new lines and single quotes `'` for JSON) inside Windows Command Prompt and PowerShell, which do not support that formatting.
* **The Fix:** Switched to using the native PowerShell command for making HTTP requests: `Invoke-RestMethod`.

## 4. Uncovering the Hidden 429 Error
* **The Error:** The API still returned a generic `{"error": "Something went wrong"}`. 
* **The Cause:** The `catch` block in `server.js` was hardcoded to return that generic string, hiding the real reason the API was failing.
* **The Fix:** Changed the error handler to return `error.message`. This revealed the true underlying issue: **`429 You exceeded your current quota`**, meaning the OpenAI API key had run out of credits.

## 5. Migrating to Groq (Free Alternative)
* **The Goal:** Get the chatbot working without having to add a credit card to OpenAI.
* **The Fix:** 
  1. Generated a free API key from GroqCloud.
  2. Added `GROQ_API_KEY` to the `.env` file.
  3. Updated the `baseURL` in the OpenAI client to point to `"https://api.groq.com/openai/v1"`.
  4. Changed the target model to `"llama-3.3-70b-versatile"`.

## 6. Restarting Stuck Node Processes
* **The Error:** Even after changing the code to use Groq, the server still returned the OpenAI 429 quota error.
* **The Cause:** The `npm run dev` script had spawned "ghost" `node.exe` processes that crashed and stayed running in the background. Because they occupied port 3000, the new code was never actually spinning up.
* **The Fix:** Force-killed all running `node.exe` processes using `taskkill /F /IM node.exe` and restarted the server fresh.

## 7. Bypassing PowerShell Text Truncation
* **The Error:** The response in the terminal ended with `**What is an API?**...`, cutting off the actual definition.
* **The Cause:** Windows PowerShell intentionally truncates long string outputs in its default table view to save screen space.
* **The Fix:** Wrapped the command in parentheses and appended `.reply` to force PowerShell to print the raw, full string.

## 8. Fixing Postman "Cannot POST" Error
* **The Error:** Postman returned an HTML error saying `Cannot POST /chat%20`.
* **The Cause:** A trailing space was accidentally added to the end of the URL in Postman. The web code for a space is `%20`, causing Express to look for a route named `/chat ` instead of `/chat`.
* **The Fix:** Deleted the trailing space in the Postman URL bar.
