# Relay 4 • offline personal assistant

[Open Relay](https://portfolio-xv5m.vercel.app/relay/app.html) · [Download Windows ZIP](https://portfolio-xv5m.vercel.app/relay/Relay-Windows.zip)

Relay uses a built-in JavaScript command parser, word overlap for memory suggestions and dynamic time warping for short voice patterns. It needs no hosted AI, model download, key or subscription. It cannot generate general answers. It only returns learned text or offers related saved entries.

## Setup
- Android: open app.html online once in Chrome, then choose Add to Home screen. Let the initial download finish before disconnecting. Reload once if updating an old version.
- Windows: stop any previous helper, extract the new ZIP to a fresh folder, install Python 3.10+ and run Start Relay.cmd. Keep the console open. The local tab works offline. Close the console to stop. No pip packages needed.
- The Windows helper uses two loopback-only HTTP routes for app launches and drive status. It has no chat service. App launches require an on-screen confirmation. The origin check does not protect against other local programs. Only use on a trusted computer.

## Examples
- remember my goal is VAPT
- what is my goal?
- teach DNS = Domain Name System
- explain DNS
- show memory
- forget DNS
- task Review my resume
- complete task 1
- note Interview at noon
- find note interview
- daily briefing
- focus mode
- calculate 18 times 4
- open notepad (Windows)
- system status (Windows)

Choose Voice training, type a command and record a distinct phrase in a quiet room. Tap the microphone to repeat it and confirm the closest match. This is experimental sound matching, not transcription or speaker authentication. Continuous listening is optional and foreground only. Remove saved patterns in Voice training. Spoken replies require a local English system voice.

Notes, tasks, sound features and facts stay in unencrypted browser storage for the current origin. Do not store secrets. No device sync. Clearing site data removes memory. Timers require an awake tab. Web searches and directions only go online when you follow a link. Calls, texts and shares open device handlers for review.

For development, serve the directory over localhost and open app.html. Run python -m unittest for helper tests. Increment the service worker cache version whenever changing assets.

## Hey Madhu
1. Select Hey Madhu, then Record Hey Madhu. Allow microphone access and say “Hey Madhu” once when prompted.
2. Select Voice training, enter a command like daily briefing, select Record phrase and say “daily briefing”. Previously trained commands also work.
3. Select Hey Madhu and Start listening. Say “Hey Madhu”, pause until AWAKE appears, then speak the trained command. Confirm Run shortcut. Listening continues until you stop it or hide the page.
4. Choose Stop listening to release the microphone. To retrain or delete the wake pattern, open Hey Madhu again.

Use the same browser and device for training and listening. The matcher learns the recorded sound, not the spelling of words. Noise, changes in pronunciation or a similar phrase may cause missed or false wakes. This is not authentication. It cannot unlock a device or work with a closed browser or locked phone.
