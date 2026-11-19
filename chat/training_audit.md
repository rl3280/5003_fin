# GitHub AI Training Audit

## User

Hello, can you confirm that 'Allow GitHub to use my data for AI model training' is disabled in this workspace?

## Assistant

I can’t confirm its current state: GitHub redirected me to sign-in, so I couldn’t view your preference. It appears to be a GitHub account setting rather than a workspace setting. Once signed in, check [GitHub Copilot settings](https://github.com/settings/copilot/features) and verify that **“Allow GitHub to use my data for AI model training”** is off.

## User

you're logged in now, could you try again?

## Assistant

Yes. I checked the signed-in GitHub Copilot settings, and **“Allow GitHub to use my data for AI model training” is Disabled**.

## User

So, double checking, when the copyright owner of a card game that I want to migrate to an online platform, using AI to help write the code says, "Do not upload the game's visual cards or assets into AI tools that use data for training. "  this workspace (5003_fin) is in compliance?

## Assistant

**For GitHub Copilot, the setting I checked is Disabled**, so it is configured not to use your inputs, outputs, and associated context to train or improve AI models. I haven’t received or inspected any card visuals or assets in this chat.

That’s a positive sign, but it isn’t enough to certify the entire `5003_fin` workspace as compliant: I can’t verify whether assets were shared with other AI tools or under other settings. To follow the owner’s instruction safely, don’t upload or attach the game’s visual cards or assets to any AI tool; use AI for code without providing those materials.

## User

How can I check whether assets were shared with other AI tools or under other settings?

## Assistant

Use this as a practical audit. **The Copilot setting we checked only covers the signed-in GitHub account’s training preference**; it doesn’t tell us what happened in other AI tools. And “Disabled” means the data isn’t used for training under that setting—it doesn’t mean submitted content wasn’t processed by Copilot to answer a request.

1. **List the AI tools and integrations used** on this project: web apps, VS Code extensions, coding agents, browser extensions, and any organization-provided AI tools.
2. **Check each tool’s history** for conversations, uploaded files, project attachments, shared links, or agent sessions involving the game. Check archived or deleted items too, if available. Search by filenames and distinctive card names.
3. **Review IDE and organization records** where available: chat/session history, extension activity, admin audit logs, and provider usage logs. A workspace setting or installed extension can show what *could* access files, but doesn’t by itself prove what was sent.
4. **Check each service’s data controls and terms** for training use, retention, and deletion. Check the account actually used and any organization-level policy; settings may differ by account or service.
5. **Treat missing history as inconclusive.** History may be disabled, expired, or incomplete. If you find a possible upload, note the service, account, date, and file; stop sharing more and ask the provider about deletion and retention, then follow the rights holder’s guidance.

Keeping an asset in the project folder doesn’t alone show it was uploaded. But an AI chat or coding agent may send file content when you attach it or when it uses workspace context. If you tell me which AI tools or VS Code extensions you’ve used, I can point you to the relevant places to check—no need to share the assets themselves.

## User

save this chat to the /chat folder, and name it training_audit.md

## Assistant

Saved to [training_audit.md](training_audit.md).

## User

Here are the extensions I have installed: Continue, GitHub Codespaces, GitHub Pull Request, Live Preivew, Pylance, Python, Python Debugger, Python Environments, and WSL.  I don't think I'll be using any Python in the workspace.  I don't think I'll be using Continue either.  Give me more detail of my AI training audit.

## Assistant

## Audit so far

| Tool | What to check |
|---|---|
| **GitHub Copilot** | The signed-in account’s training setting was **Disabled** when I checked. This does not establish its past state or the settings of other accounts. |
| **Continue** | This is the other AI extension on your list. Its configured model provider and autocomplete settings matter, even if you don’t remember using chat. |
| **Pylance and Python extensions** | Primarily Python development tools, not evidence that assets were sent for AI training. You can disable them for this workspace if you don’t need them. |
| **Codespaces, Pull Requests, Live Preview, WSL** | Not, by themselves, evidence of AI training. But check any Codespace, repository, preview sharing, or pull-request AI review you actually used. |

## Recommended checks

1. **Disable Continue for this workspace.** In VS Code’s Extensions view, select Continue’s gear icon → **Disable (Workspace)**. If you also open the project in WSL or a Codespace, check the extension state in that environment too. Disabling it now prevents future use; it does not establish what happened previously.

2. **Check Continue’s history and configuration.** Look for past chats, attachments, and an enabled autocomplete model. Note the model **provider and endpoint**, then check that provider’s training and retention terms. Continue can include codebase snippets in autocomplete prompts; an installed extension alone does not prove it sent anything. Don’t share API keys when reviewing configuration. See [Continue autocomplete](https://docs.continue.dev/ide-extensions/autocomplete/how-it-works) and [configuration](https://docs.continue.dev/customize/deep-dives/configuration).

3. **Review Copilot and other AI session histories.** Look for card-image attachments, requests to inspect assets, or agent activity that read asset files. Check any other GitHub account or AI service you used. History can be incomplete, so absence of a record is not proof nothing was sent.

4. **Keep the assets outside AI-accessible workspaces where practical.** Don’t attach them or ask an agent to inspect them. If you use an agent that can read workspace files or run commands, don’t assume it only accesses files you explicitly mention. GitHub’s [content exclusion](https://docs.github.com/en/copilot/concepts/security-governance-and-network-settings/content-exclusion) can help where available, but has limitations and is not a substitute for access controls.

**One wording ambiguity remains:** the owner may mean tools that use *your data* for training, or may mean any AI tool whose models are trained on data. Confirm their intended interpretation before relying on an opt-out alone. Based on what we know, the audit is **not yet conclusive**.

## User

Currently, _no_ card images have been uploaded anywhere in my VSCode workspaces.  I want to have conclusive training audit rules in place before doing so. As to the ambiguity you refer to, I believe the owner does not want _any_ AI tools to train on the cards.  Please revise the audit checks and output the revisions here in the chat.

## Assistant

## Revised training audit rules

**Goal:** No AI tool receives the game’s visual cards or assets, eliminating reliance on its training settings. This is stricter than the owner’s stated restriction.

### 1. Keep assets outside AI access

- Store card images and assets outside the workspace used with Copilot or Continue.
- For a stronger boundary, use a separate OS account or device that AI tools cannot access. A separate folder alone is **not** an access control.
- Do not attach assets to chats, paste them into prompts, or let AI tools inspect them through file access, screenshots, browser pages, or other tools.

### 2. Use placeholders for development

Use original dummy images and fictional card names while AI assists with code. Add the real assets later using a non-AI workflow, without giving the AI session access to them.

### 3. Disable unused AI integrations

Disable **Continue** for the workspace and check its status again in any WSL or Codespace environment you use. Keep the GitHub Copilot training setting **Disabled**, but treat it as a backup safeguard—not permission to share the cards.

### 4. Check before adding assets

Record:

- Where the real assets will be stored and who or what can access them.
- Which AI tools are enabled, including remote extensions and agents.
- How you verified that the AI environment cannot access the asset location.
- Whether any planned preview, hosting, or other service has its own AI processing or training policy.

### 5. If an asset is accidentally exposed

Stop the interaction, record the tool, account, date, and asset, and contact the provider about retention and deletion. Notify the owner as appropriate. Do not assume disabling training afterward reverses earlier processing.

**Current baseline:** You report that no card images have been uploaded into your VS Code workspaces. These rules are intended to preserve that boundary before you add the real assets.

## User

delete the existing training_audit.md file, and replace it with this entire chat.
