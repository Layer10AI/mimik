# Chrome Web Store listing: ValueScout Show-me

Text to paste into the Chrome Web Store developer dashboard for the store build (`VALUESCOUT_STORE=1 pnpm build`, or the `valuescout-show-me-store-<sha>.zip` attached to each `valuescout-<sha>` release).

## Store listing

**Name:** ValueScout Show-me

**Summary (132 characters max):**
Do a task once and get a step-by-step guide with screenshots. Make your own guides, or show your work in a ValueScout interview.

**Description:**
ValueScout Show-me turns a task you do in your browser into a step-by-step guide.

Press record and do the task the way you normally would. Each click and field becomes a named step, such as "Click Create invoice", with a screenshot that highlights what you clicked. Then edit the steps, blur anything private, and export the guide.

Use it to:
- answer a "how do I do this?" question with a GIF
- hand a new colleague a PDF or Word guide
- report a bug with the exact clicks that led to it

Export as GIF, video, PDF, Word, web page or Markdown. There is no account to create.

In a ValueScout interview:
If your interviewer has switched on screen sharing, the interview page offers to record with ValueScout Show-me, so you can show your work instead of only describing it. You see every step and screenshot before anything is sent, you can remove any of them, and they go to your interviewer only with your next answer.

Your privacy:
- It records only while a recording you started is running.
- Guides you make yourself stay in your browser until you export or share them. ValueScout and Layer10 never receive them.
- In your own guides, a step can include text you typed. You can turn that off in settings, and exports remove typed text from the steps by default. Screenshots show whatever was on the page, so blur anything private.
- In a ValueScout interview, it never records what you type into fields as part of a step, and it doesn't record the interview page itself.
- It never records the contents of password fields.
- To show a site's icon next to a guide, it asks Google's icon service, which receives the site's name.
- Optional features, such as voice narration or AI step descriptions, are off until you add your own API key. Their text or audio goes to the provider you chose.

Based on Mimik, the open-source step recorder by Westpoint (MIT licence).

**Category:** Workflow & Planning (alternative: Productivity)

**Language:** English

## Privacy practices tab

**Single purpose:**
Record the steps a person takes in their browser, with screenshots, as a step-by-step guide they can keep, export, or show in a ValueScout interview.

**Permission justifications:**

| Permission | Why it's needed |
|---|---|
| Host access to all sites | The person shows their own work, which happens on whatever sites and tools they use. The extension records clicks and takes the screenshot on the page they're working in, so it must run on those pages. It does this only while a recording is running. |
| `activeTab` | To take the screenshot of the tab the person is working in when they click. |
| `tabs` | To follow the person across tabs during a recording (opening a link in a new tab is part of the work), and to find the ValueScout interview tab that started the recording. |
| `scripting` | To add the step recorder to tabs that were already open before the extension was installed or updated. |
| `webNavigation` | To note which page each step happened on, so steps stay in order when the person moves between pages. |
| `storage` | To keep settings, and to know whether a recording is running if the browser restarts the extension mid-recording. |
| `unlimitedStorage` | Steps and screenshots are kept locally until they're sent with an answer, and screenshots can exceed the default storage quota. |
| `sidePanel` | To show the recording controls and recorded steps in Chrome's side panel. |
| `offscreen` | To keep the microphone open in a background page for the optional voice narration feature. It's used only when the person turns narration on. |

**Remote code:** No. All code is packaged in the extension.

**Data usage:** tick these categories.
- **Website content:** screenshots of pages the person records, and the names of the buttons and fields they click.
- **User activity:** the clicks and page changes during a recording.

Then certify all three statements:
- I do not sell or transfer user data to third parties, outside of the approved use cases.
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending purposes.

**Privacy policy URL:** https://valuescout.layer10.ai/privacy/show-me.html

## Distribution

**Visibility:** Public.

**Regions:** All regions.

## Assets still needed

- **Screenshots:** 1–5 images at 1280×800 or 640×400. Suggested shots:
  1. the interview page with recorded steps and screenshots before sending
  2. the button that starts a recording on the interview page
  3. the consultant view with the screenshots
- **Small promo tile (optional):** 440×280.
- **Store icon:** 128×128. It's in the zip at `valuescout/icon128.png`.
