# Clone and sync a GitHub repository in VS Code

## Clone the repository

1. On GitHub, open the repository and select **Code**. Copy its HTTPS or SSH URL.
2. In VS Code, open the Command Palette (`Ctrl+Shift+P` on Windows/Linux or `Cmd+Shift+P` on macOS).
3. Run **Git: Clone** and paste the repository URL.
4. Choose a location on your computer. When cloning finishes, select **Open**.
5. If prompted, sign in to GitHub or authorize VS Code.

Alternatively, run this in a terminal, replacing the URL with the one copied from GitHub:

```bash
git clone https://github.com/OWNER/REPOSITORY.git
```

Then open the cloned folder in VS Code.

## Sync changes after cloning

- To get the latest changes from GitHub, use **Git: Pull** from the Command Palette, or select **Sync Changes** in Source Control.
- To share your local changes, save your files, stage and commit them in **Source Control**, then select **Sync Changes** or **Push**.

If the repository is already open in VS Code, use **Git: Pull** to update it. **Sync Changes** pulls and pushes changes between the local branch and its configured remote.
