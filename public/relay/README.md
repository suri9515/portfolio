# Relay • personal command assistant

[Launch Relay](https://portfolio-xv5m.vercel.app/relay/app.html) · [Windows package](https://portfolio-xv5m.vercel.app/relay/Relay-Windows.zip)

No account, API keys, paid endpoints or model subscriptions. The parser matches supported English commands locally. This is a personal launcher, not a conversational LLM.

## Windows
Install Python 3.10+ from python.org. Extract the entire ZIP and double-click Start Relay.cmd or run py -3 relay.py. Keep the console open. In the local tab, type or speak "open notepad", "open calculator", "open paint", "open explorer", "open downloads" or "open documents". Confirm on screen. Close the terminal to stop. Apps must be installed and folders use standard Windows paths. No administrator rights required. Keep the service on loopback. The origin check protects against other web pages, not malicious local programs.

## Android
Open the launch link in Chrome. Use the browser menu to install or add to Home screen. Try "directions to Bengaluru", "share Hello", "call 5550100" or "text 5550100 Hello". Use your own number without spaces. Review calls and messages in the receiving app. Support depends on installed handlers.

## Both
Try "task Buy milk", "note Flight at noon", "time", "timer 3 minutes", "search weather", "youtube guitar lessons" or "open github". Use Commands for more examples. Timers require an open, awake tab. Voice recognition is optional, browser dependent and may send audio to the browser provider. Only use voice for non-sensitive content. Keyboard commands work without speech. Saved data is unencrypted in local storage, shared with other pages on that origin. Clearing browser data erases it. There is no device pairing, remote control, background listening or cloud sync.

For development serve the directory on localhost and open app.html. Test the Windows helper with python test_relay.py (mock launches). Increment the service worker cache version when updating assets.
