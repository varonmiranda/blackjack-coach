# Coach Carter

A blackjack card-counting trainer with short lessons, a strict coach, and progress that follows you between devices.

**Play it:** https://varonmiranda.github.io/blackjack-coach/

- **Path:** 16 lessons in six units: card values, running count, true count, basic strategy, live table, bets and deviations.
- **Dealing drill:** you set the speed (0.15 to 2.5 seconds a card). The count stays hidden until Coach asks for the running or true count, at random or at the end.
- **Live table:** Coach stops you on every play that isn't basic strategy.
- **Table rules:** 1, 2, 4, 6 or 8 decks, dealer stands or hits on soft 17, double after split on or off, and how deep the shoe is dealt. The strategy chart changes to match.
- **Progress:** weak spots ranked worst first, a workout built from them, streaks, and your history from joining to table-ready.

A fan-made practice tool, not connected to or endorsed by Ken Carter or the film *Coach Carter*. The coach in the app, Coach Whitlock, is a made-up character.

Practice chips only. Counting in your head is legal, but casinos can ask counters to leave.

## Status now (Dec 21, 2026)

| Item | State |
|---|---|
| Live site | Up, on GitHub Pages |
| Logins and saving | Working through Supabase. Confirmed with real sign-ups |
| Confirmation email | Off by choice |
| Admin | Set up, with a Players page |
| Automated tests | 21 passing: 13 for the rules, strategy and progress, 8 for database privacy |

**Not done yet**
- Password-reset emails use Supabase's test sender, so they may not reach players. Real resets are untested.
- Google sign-in is built but switched off.
- The bankroll simulator from the first version was not carried over.

## How it is built

Plain HTML, CSS and JavaScript with no build step, hosted on GitHub Pages. Supabase handles logins and the database. Without Supabase settings the app still works and saves in the browser.

| Path | What it does |
|---|---|
| `js/app.js` | Pages, lessons, dealing drill, live table |
| `js/rules.js` | Cards, counting, strategy lookups |
| `js/strategy-data.js` | Strategy charts, calculated by `tools/make-strategy.mjs` |
| `js/state.js` | A player's record, and combining it across devices |
| `js/cloud.js` | Logins and saving |
| `js/coach.js` | Coach Whitlock's lines and drawing |
| `supabase/migrations/` | Tables, privacy rules and functions |

The charts are worked out from exact card odds for each rule set and checked against the published 6-deck chart. The edge, bet ramp and 18 count-based plays use common rules of thumb. Count-based plays apply with 4 or more decks when the dealer stands on soft 17.

## Connect Supabase

1. Create a project at [supabase.com](https://supabase.com/dashboard).
2. Create the tables, either way:
   - **From GitHub:** in **Project Settings > Integrations**, connect this repository, set the working directory to `.`, turn on **Deploy to production** and enable it. Files in `supabase/migrations` are applied on the next push to `main`.
   - **By hand:** paste all of [`supabase/migrations/20261221000000_count_coach.sql`](supabase/migrations/20261221000000_count_coach.sql) into **SQL Editor** and press **Run**.
3. Under **Authentication > URL Configuration**, set both the Site URL and a Redirect URL to the live address above.
4. Under **Authentication > Sign In / Providers > Email**, turn off **Confirm email**, so players are signed in as soon as they sign up and no email is sent.
5. Put the project URL and the **publishable** key in [`config.js`](config.js). Never put the secret key there.
6. Sign up in the app, then run the last line of that SQL file with your email to become the admin.

For Google sign-in, turn it on under **Authentication > Sign In / Providers** and set `GOOGLE_SIGN_IN` to `true`. Password resets are the only emails the app sends. For those to reach players, add your own email sender under **Authentication > Emails**, because the built-in one is only for testing.

The login settings in steps 3 and 4 are also in [`supabase/config.toml`](supabase/config.toml). With the Supabase command-line tool linked to the project, `supabase db push --remote` and `supabase config push` do steps 2 to 4.

## Privacy

Players can read and add only their own rows. The database enforces this, not the page. Admins can see every player's email, name and progress. Players can delete their account and everything in it. Tests for these rules are in `test/database.test.mjs`.

## Publishing a change

Change the `?v=` tag in `index.html` and the `js/` imports to a new value, the same everywhere, so browsers load the new files together.

## Tests

```
npm install
npm test
```

Third-party files in `vendor/`: supabase-js (MIT) and Barlow (SIL Open Font License).

## Project history

Newest last. Add a dated entry for each change, and update "Status now" above.

**Dec 12 to 20, 2026: first versions.** A single-page tutor, before this repository. It taught card values, running count, true count and play. A second version added a gentler first lesson, saved progress and a progress page.

**Dec 20, 2026: this app.**
- Rebuilt as a website with 16 lessons, points, streaks, a daily goal and extra practice on missed questions.
- Created Coach Whitlock, an original character who calls players by title and last name.
- Added the dealing drill (adjustable speed, hidden count checks), instant strategy correction, and table rules for decks, soft 17, splits and shuffle point.
- Calculated strategy charts for every rule set from exact card odds. Fixed an early error that split fives, and matched the 6-deck charts to published ones.
- Wrote the accounts, saving and privacy rules, and tested them on a local database, including lost connections and account deletion.
- Fixed the gym's "True count" setting, which asked for the true count but graded the running count.
- Published to GitHub and GitHub Pages.

**Dec 21, 2026: accounts live, new name.**
- Removed the confirmation email from sign-up.
- Connected Supabase: created the tables, set the login address and an 8-character minimum password, and added the public key.
- Confirmed that real accounts save progress, and set up the admin.
- Renamed the app from Count Coach to Coach Carter, with a note that it is not connected to the film or Ken Carter.
- Gave Coach Whitlock happy and strict reactions in drills, at the table, on results and on the Progress page.
- Made updates load fresh files, so browsers stop showing old versions.
- Fixed the wrong intro when replaying "Meet the cards".
- Added this history, and a card on [the portfolio site](https://varonmiranda.github.io/), titled Coach Carter.
