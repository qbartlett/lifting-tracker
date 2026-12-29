# Running the IronTrack demo

For a Chromebook's Linux terminal (or any Debian/Ubuntu machine) with Bun and Postgres installed.

## Start it

```bash
sudo service postgresql start
cd ~/lifting-tracker && bun run demo
```

The first line starts the **database**, which stores accounts and plans. The second starts the **server** (which
talks to the database and Google) and the **app** (what you see in the browser). Keep that terminal open, and press
`Ctrl+C` in it to stop.

It's ready when you see both `IronTrack server listening on :8787` and `Local: http://localhost:3000/`.
With Google set up, you also see `Google Sheets plans enabled`.

- **Coach:** open http://localhost:3000 in your normal browser window and sign in.
- **Athlete:** open the same address in a second browser profile, so both can be signed in at once.

Always use `localhost:3000`. The server refuses the "Network" address.

## Show the Sheets sync

1. In the Google Sheet, change a **Reps** cell from `8` to `8-10`.
2. Coach: **Coach > Sheets**, press the circular arrow ("Read the sheet now").
3. Athlete: **Program** tab, press the circular arrow, then click the session's **name** (not the red play button). The
   exercise now says `8-10`.
4. In the sheet, type `ten` in a **Sets** cell, then press the coach's arrow. The coach sees the row and what's wrong.
5. Press the athlete's arrow. The last good plan is still there.
6. Put the sheet back to `8` and `3`, and press the coach's arrow, so it's ready for next time.

Show the change on the **Program** tab, not in a running workout. Starting a workout copies the plan at that moment, and
fills in the low end of a range (`8` for `8-10`).

Press the **coach's arrow first**. It reads the sheet immediately; the athlete's arrow shows what was last read.

## If something is wrong

| What you see | What to do |
|---|---|
| "The database is not running" | `sudo service postgresql start` |
| "Something is already using port..." | Another copy is running. Press `Ctrl+C` in its terminal |
| "Cannot reach the server" in the app | The `bun run demo` terminal was closed or stopped. Start it again |
| Sheets page says it isn't connected to Google | Check the `GOOGLE_SERVICE_ACCOUNT_FILE` line in `server/.env`, then restart |
| "No access to that sheet" | Share the sheet, as Editor, with the address shown on the Sheets page |
| Reps turned into a date | Select the Reps column, **Format > Number > Plain text**, and type `8-10` again |
| Athlete sees "Nothing scheduled this week" | Set the tab's start date to this week's Monday. Days before the start date are hidden |

## First time only

1. Create the database (`test` is the local Postgres password used here):
   ```bash
   PGPASSWORD=test psql -h localhost -U postgres -c "CREATE DATABASE irontrack_dev;"
   ```
2. Create `server/.env` with:
   ```
   DATABASE_URL=postgres://postgres:test@localhost:5432/irontrack_dev
   PORT=8787
   CORS_ORIGINS=http://localhost:3000
   APP_URL=http://localhost:3000
   GOOGLE_SERVICE_ACCOUNT_FILE=/home/YOUR_LINUX_NAME/irontrack-google-key.json
   ```
   Leave out the last line until you have a Google key. Use the full path: `~` doesn't work there.
3. Get the key by following steps 1 to 4 of "Google Sheets" in [`deploy/README.md`](deploy/README.md). Keep the file
   **outside** this folder so it can't be committed, and never paste it anywhere.
4. Run `bun install` in `~/lifting-tracker`.
