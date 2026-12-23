# Relay • personal command assistant

[Launch Relay](https://portfolio-xv5m.vercel.app/relay/app.html) · [Windows package](https://portfolio-xv5m.vercel.app/relay/Relay-Windows.zip)

Free mode needs no API key. Astra is opt-in and billed separately. The parser matches supported English commands locally. This is a personal launcher, not a conversational LLM.

## Windows
Install Python 3.10+ from python.org. Extract the entire ZIP and double-click Start Relay.cmd or run py -3 relay.py. Keep the console open. In the local tab, type or speak "open notepad", "open calculator", "open paint", "open explorer", "open downloads" or "open documents". Confirm on screen. Close the terminal to stop. Apps must be installed and folders use standard Windows paths. No administrator rights required. Keep the service on loopback. The origin check protects against other web pages, not malicious local programs.

## Android
Open the launch link in Chrome. Use the browser menu to install or add to Home screen. Try "directions to Bengaluru", "share Hello", "call 5550100" or "text 5550100 Hello". Use your own number without spaces. Review calls and messages in the receiving app. Support depends on installed handlers.

## Both
Try "task Buy milk", "note Flight at noon", "time", "timer 3 minutes", "search weather", "youtube guitar lessons" or "open github". Use Commands for more examples. Timers require an open, awake tab. Voice recognition is optional, browser dependent and may send audio to the browser provider. Only use voice for non-sensitive content. Keyboard commands work without speech. Saved data is unencrypted in local storage, shared with other pages on that origin. Clearing browser data erases it. There is no device pairing, remote control, background listening or cloud sync.

For development serve the directory on localhost and open app.html. Test the Windows helper with python test_relay.py (mock launches). Increment the service worker cache version when updating assets.

## Relay 2 • voice and AI
- Free launcher: Start Relay.cmd. Use "briefing", "focus mode", "calculate 12 times 8", "find note project", "complete task 1" or "system status". For local chat, install Ollama, run ollama pull llama3.2:1b, then try "ask explain DNS". Four recent exchanges are held in the tab. Use "clear chat" to forget them.
- Optional paid launcher: close the previous helper, start Start Astra.cmd and enter your own OpenAI API key at the hidden prompt. It stays in process memory. Type "astra explain DNS" and review the text before choosing Send to Astra. This sends the question to OpenAI using gpt-6.3-astra via the Responses API with store disabled and up to 1200 output tokens. Each question is independent. Usage may incur charges even if no answer appears. Only run on a trusted PC. Other programs running locally could call the helper. Close it after use.
- Turn on Hey Relay to listen while this tab is visible. Speak one phrase such as "Hey Relay, daily briefing". Voice recognition is browser-dependent, may transmit audio online, and stops when the tab is hidden. Model output is displayed as text and cannot launch apps.
