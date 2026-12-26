# Starting the game on your own computer

The game needs [Node.js](https://nodejs.org) 22 or later. The first start gets everything else, and takes a minute.

| Where | To play there | To play on a phone or tablet nearby |
| --- | --- | --- |
| Windows | Double-click `play.cmd` | Double-click `phone.cmd` |
| Mac | Double-click `play.command` | Double-click `phone.command` |
| Linux | `bin/play.sh` | `bin/phone.sh` |
| Android | See below | |
| iPhone, iPad | See below | |

Leave the window open while you play. `Ctrl+C` in it stops the game.

**Android, iPhone and iPad:** start one of the `phone` scripts on a computer on the same Wi-Fi. It builds the game and shows an
address, such as `http://192.168.1.20:4173/`: open that in the browser of the phone or tablet. Anyone on that network can open it too,
but they see only the built game, not the files of the project. The computer's firewall may ask whether Node.js may take connections:
allow it on private networks.

**Android without a computer:** in the [Termux](https://termux.dev) app, `pkg install nodejs git`, clone the repository, and run
`bin/play.sh` in it. This has not been tried.

**iPhone and iPad without a computer:** not possible, because iOS lets no app run Node.js for the browser. Play the
[game's own site](https://uncivil.zaptillion.net) instead: Share, then Add to Home Screen, keeps it for playing without a network.

If a port is taken, the next free one is used. `--port 5180` asks for another, and `--no-open` leaves the browser alone.
