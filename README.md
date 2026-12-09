# GitHub Contribution Streak for Stream Deck

[日本語](README.ja.md)

A macOS Stream Deck plugin showing today's GitHub contribution status and consecutive contribution days.

## Contribution Streak

| Pending | Achieved | Error |
| :---: | :---: | :---: |
| ![Yellow flame](docs/images/pending.svg) | ![Red-orange streak: 1282 days](docs/images/achieved.svg) | ![Gray ERR API icon](docs/images/error.svg) |
| No contribution today | Current streak, including today | API or authentication error |

The displayed streak (1282 days) is an example.

## Today's Contributions

| No contributions | Contributions made | Error |
| :---: | :---: | :---: |
| ![Yellow: 0 today](docs/images/today-pending.svg) | ![Green: 11 today](docs/images/today-achieved.svg) | ![Gray ERR API icon](docs/images/today-error.svg) |
| 0 contributions today | Number of contributions today | API or authentication error |

The displayed count (11) is an example.

Independent project; not affiliated with GitHub or Elgato.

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

The following steps are the same for both methods. Run the commands from the folder containing `io.github.yowatanabe.github-streak.sdPlugin`.

Completely quit Stream Deck using its menu (closing the window is not enough). Copy the plugin directory:

```bash
mkdir -p "$HOME/Library/Application Support/com.elgato.StreamDeck/Plugins"
cp -R io.github.yowatanabe.github-streak.sdPlugin \
  "$HOME/Library/Application Support/com.elgato.StreamDeck/Plugins/"
```

Restart Stream Deck, then drag **GitHub Streak > Contribution Streak** or **GitHub Streak > Today's Contributions** onto a key. Both actions can be used simultaneously. Select each key to change its refresh interval. Press a key for an immediate refresh. To update an existing installation, completely quit Stream Deck and repeat the copy command; keys using the new UUID keep their action ID.

### Migration from the development version

If you previously installed `com.local.github-streak.sdPlugin`, quit Stream Deck, remove that old plugin folder from the Plugins directory, install the new plugin, restart Stream Deck, and reassign both actions. The UUID changed before the first official release, so old keys and settings are not migrated automatically.

## Implementation and limitations

Uses the Stream Deck WebSocket protocol, built-in Node.js 24 runtime and GitHub GraphQL API through GitHub CLI. No npm dependencies or stored token. Follows the active github.com CLI account. Uses Asia/Tokyo for today's date; GitHub's calendar aggregation may differ near midnight. Private contributions depend on access and GitHub eligibility/visibility rules. Contributions may take time to appear. Queries 180-day windows until a zero day or account creation, so streaks are not capped at one year. Refreshes on date change and detected sleep/wake.

Concurrent refreshes share calendar requests. Today's count does not depend on historical streak requests. The original streak action's display and manual refresh were confirmed on a physical Stream Deck; the updated two-action version, automatic refresh, midnight transition and exact live counts still require device verification.

## Troubleshooting

- Missing action: completely quit and restart Stream Deck; check plugin folder and version.
- ERR: run `gh auth status --hostname github.com` and check network connectivity.
- Logs: `~/Library/Logs/ElgatoStreamDeck/StreamDeck.log` (filename may vary by version).

## Uninstall

Quit Stream Deck, remove the installed `io.github.yowatanabe.github-streak.sdPlugin` directory from the Plugins folder, then restart Stream Deck.

## Development and releases

Run `node --test tests/*.test.js` with Node.js 24. See [release process](docs/release.md) for automated packaging and publishing.

## License

This project is licensed under the [MIT License](LICENSE).
