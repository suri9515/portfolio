# Madhu • voice assistant for Windows and Android

[Launch](https://portfolio-xv5m.vercel.app/relay/app.html) · [Download package](https://portfolio-xv5m.vercel.app/relay/Relay-Windows.zip) · [Classic offline shortcuts](https://portfolio-xv5m.vercel.app/relay/classic.html)

## Start speaking
Use a browser supporting SpeechRecognition (try Chrome or Edge). Tap Start listening once, grant access and keep the page visible. Say “Hey Madhu” and wait for “Yes?”, or speak a full command. No voice training needed in this mode. Say “confirm” or “cancel” within 15 seconds when prompted. Say “stop listening” to release the mic. Hiding the tab stops listening. Use a quiet room. Other people and recorded voices can trigger commands.

The browser may process microphone audio online even before the wake phrase. Replies use browser speech synthesis. Recognition, spoken replies and continuous restarts depend on browser permissions and device support. No background or lock-screen access. Browser and system protections may require a tap for links, calls and sending messages. Each device acts independently.

## Grok setup
Grok is optional and usage may cost money. Start with a restricted key and spending limits in your [xAI console](https://console.x.ai/). Never put the key in source control, browser code, the access-code box or chat. The new assistant asks before sending a question and up to three recent Grok exchanges to the Responses API. Say “Hey Madhu, clear chat” to clear this context. Responses are text only. Never dictate passwords, financial or private account data.

### Local Windows
Install Python 3.10 or newer. Extract all files to a new folder. Stop old helpers. Run Start Madhu.cmd. Enter your key at the hidden terminal prompt or skip with Enter. Use the local page it opens. Stop with Ctrl+C. Start Relay.cmd also works without Grok. Windows opens selected apps and standard folders only. This helper listens on 127.0.0.1. Other programs on your device can access the local service. Use only on a trusted computer.

### Android
For the hosted version configure the protected Vercel endpoint below. Alternatively use a local Python terminal such as Termux. Install Python, extract the download, change to the folder containing relay.py and run:

    python relay.py --grok

Enter the key in the terminal. Keep it running and open http://127.0.0.1:8765/app.html in Chrome on the same phone. Android may suspend the terminal. The Android helper cannot open Windows apps.

### Hosted mobile and desktop
The Next.js route pages/api/madhu.js stays disabled unless both server-only environment variables are set in Vercel. Add XAI_API_KEY and MADHU_ACCESS_TOKEN (a different random secret, at least 24 characters, preferably 32 random bytes in hex). Never use a NEXT_PUBLIC_ prefix. Redeploy, open Grok setup and enter only the access token. This token authorizes billable usage. Keep it private. Reload to clear it. The hosted site cannot control a laptop remotely.

## Voice examples
- Hey Madhu, take a note interview on Friday
- Hey Madhu, add task review my résumé
- Hey Madhu, read my tasks
- Hey Madhu, complete task one
- Hey Madhu, set a timer for five minutes
- Hey Madhu, open Notepad
- Hey Madhu, system status
- Hey Madhu, directions to Bengaluru
- Hey Madhu, text 5550100 saying I am on my way
- Hey Madhu, draft an email I can join on Monday
- Hey Madhu, ask Grok how to prepare for an interview

Tasks and notes are unencrypted local browser data. Timers need an awake tab. A reminder task is a list entry, not a scheduled notification. External services receive queries when you open them. Run python -m unittest to test the helper.
