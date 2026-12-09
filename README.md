# GitHub Contribution Streak for Stream Deck

[日本語](README.ja.md)

A macOS Stream Deck plugin showing today's GitHub contribution status and consecutive contribution days.

## Button states

| Pending | Achieved | Error |
| :---: | :---: | :---: |
| ![Yellow GitHub icon](docs/images/pending.svg) | ![Green streak: 1282 days](docs/images/achieved.svg) | ![Gray ERR API icon](docs/images/error.svg) |
| No contribution today | Current streak, including today | API or authentication error |

The displayed streak (1282 days) is an example.

## Features

- Automatic refresh every 60 minutes by default; configurable to 5, 15, 30, 60, 120 or 360 minutes.
- Press the key to refresh immediately.

## Requirements

- macOS 13 or later
- Stream Deck 7.1 or later (button display and manual refresh confirmed on 7.6.1)
- GitHub CLI authenticated on github.com

## Installation

Install GitHub CLI if needed:

```bash
brew install gh
gh auth login
gh auth status --hostname github.com
```

### Download the plugin

Choose either of the following methods.

**Option 1: Download ZIP**

1. On the [repository page](https://github.com/yowatanabe/streamdeck-github-streak), select **Code > Download ZIP**.
2. Extract the ZIP file and open the extracted folder in Terminal. For example, if extracted to Downloads:

```bash
cd ~/Downloads/streamdeck-github-streak-main
```

**Option 2: Git Clone**

```bash
git clone https://github.com/yowatanabe/streamdeck-github-streak.git
cd streamdeck-github-streak
```

### Install the plugin

The following steps are the same for both methods. Run the commands from the folder containing `com.local.github-streak.sdPlugin`.

Completely quit Stream Deck using its menu (closing the window is not enough). Copy the plugin directory:

```bash
mkdir -p "$HOME/Library/Application Support/com.elgato.StreamDeck/Plugins"
cp -R com.local.github-streak.sdPlugin \
  "$HOME/Library/Application Support/com.elgato.StreamDeck/Plugins/"
```

Restart Stream Deck, then drag **GitHub Streak > Contribution Streak** onto a key. Select the key to change the refresh interval. Press the physical key for an immediate refresh.

## Implementation and limitations

Uses the Stream Deck WebSocket protocol, built-in Node.js 24 runtime and GitHub GraphQL API through GitHub CLI. No npm dependencies or stored token. Follows the active github.com CLI account. Uses Asia/Tokyo for today's date; GitHub's calendar aggregation may differ near midnight. Private contributions depend on access and GitHub eligibility/visibility rules. Contributions may take time to appear. Queries 180-day windows until a zero day or account creation, so streaks are not capped at one year. Refreshes on date change and detected sleep/wake.

Button display and manual refresh have been confirmed on a physical Stream Deck; automatic refresh, midnight transition and the exact live streak count have not yet been independently verified.

## Troubleshooting

- Missing action: completely quit and restart Stream Deck; check plugin folder and version.
- ERR: run `gh auth status --hostname github.com` and check network connectivity.
- Logs: `~/Library/Logs/ElgatoStreamDeck/StreamDeck.log` (filename may vary by version).

## Uninstall

Quit Stream Deck, remove the installed `com.local.github-streak.sdPlugin` directory from the Plugins folder, then restart Stream Deck.
