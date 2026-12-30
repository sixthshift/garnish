# Shipping and running it

A change reaches the household as a finished image. When a change is pushed to `main`, GitHub Actions runs every check, works out the next version number from the commit messages, records that number on `main`, then builds the image and publishes it. The household's server builds nothing. It pulls the image and swaps its container for a new one. The data folder isn't part of the image, so it carries straight over. The first request the new container answers brings the database up to date, after copying it aside.

Each section below is one choice along that path: what it protects and what it costs. The exact files, tags and variables are in [Persistence and deploy](../reference/persistence.md#deploy), and the household's commands are in [Updates and troubleshooting](../guides/maintenance.md). The tests that hold each choice are in [Checks by feature](../development/checks.md#shipping-and-the-start).

## Nothing ships that hasn't run in a browser

Two jobs gate the image, both on the Bun version the image runs. One runs the type check, the unit tests and the linter. The other builds the app, serves the build over an empty data folder with no model set up, and drives it in Chromium. The job that builds the image waits for both, so a failure in either publishes nothing and uses no version number.

The browser job exists because the unit tests never load the code a browser runs. A release once shipped a New recipe page and a Style page that crashed as their code loaded, while every unit test passed. The fault was in what the production build kept, so the dev server wouldn't have shown it, and fetching each page would only have seen two successful answers. [Testing](../development/testing.md) explains the three layers.

## The version number says whether an update adds anything

The workflow reads every commit message since the last release and applies the largest change any of them announces. A message starting `feat:` raises the middle number. A `!` after the type, or a `BREAKING CHANGE:` footer, raises the first. Anything else, including a plain sentence, raises the last.

The household wants to know, before it pulls, whether an update is a fix or a feature. Under these rules, a release where only the last number moved holds no feature. A message with no type counts as a fix so that the rule costs nothing on commits that ignore it. The price is that a feature committed as a plain sentence goes out as a fix, and the number understates it.

The release notes come from the same messages, grouped by kind, with housekeeping commits left out. The rules are a few lines of tested code in the repository. A release tool such as release-please would add a bot, a manifest and release pull requests to a project with one committer.

## Why is the version pushed before the image is built?

Straight after working out the number, the workflow commits the new `package.json`, tags it, and pushes the commit and the tag together in one atomic push, which Git accepts whole or refuses whole. Only then does it build.

The order matters when someone pushes to `main` while a run is going. Only one run goes at a time, so the newer push's run waits behind this one. When this run reaches its push, `main` has moved on, Git refuses the push, and the job stops with nothing published. The newer run then ships both sets of commits under the next number. Publishing first and recording the number afterwards let two different images go out under one number, and an image go out under a number `main` never recorded. The price of the current order is that a build failing after the push spends a number on no image. The releases page then skips a number, which is harmless: the next release's notes start from the last one that was published, so they include what the skipped one held.

The release commit is marked `[skip ci]` so that it doesn't start the workflow again.

## The image holds the built program and two helpers

The image is built in two stages. The first installs the dependencies and builds the app. The second starts from Bun's slim Debian image and copies in only the built program, plus one program the app may call: a headless Chromium, which the import uses for a recipe page that refuses a plain download or draws its recipe with JavaScript. The database migrations are compiled into the built program, so the image needs no source tree.

The build records the commit it came from beside the version number, and Settings, every error screen and the health check show both. A build of a fix that hasn't been released yet carries the same version number as the last release, so the number alone can't say whether the fix is in what's running. The commit can. The image is built without the repository's history, so the workflow passes the commit in. It is the commit that was pushed, one step before the release commit the tag points at, with the same code.

The container runs as root, as Mealie's does by default, so a host folder mounted as the data folder needs no ownership set up. The image is built for both amd64 and arm64, so the same image runs on an ordinary x86 computer and on an Apple-silicon Mac. Each is built on a GitHub machine of its own kind, and the two are then joined under one name. One machine used to build both by imitating the other processor. That sometimes hung, and because only one run goes at a time, it held up every release behind it. For the same reason each job now has a time limit.

## The JIT is off

Bun normally compiles hot code as it runs, using a just-in-time compiler (the JIT). The image turns it off. Measured on the household's own data, after 30 backups and then 200 page loads and 200 more backups, the server held about 200 MB of memory with the JIT and 111 MB without. Page requests took 4 to 5 ms either way.

One household's server is idle almost all the time and does little when it isn't. The JIT's speed buys nothing anyone notices, while its memory is paid all day on what may be a small computer. The one thing it visibly sped up, the checksum in each backup, now uses Bun's built-in function instead. Other heavy work, such as a large restore or parsing during an import, runs slower without it. At one household's sizes that is a fraction of a second. Removing `BUN_JSC_useJIT=0` from the Dockerfile turns it back on.

## What if the new version can't start?

The start opens and migrates the database. If it fails, perhaps because the data folder can't be written or a migration fails, the server stays up and answers every request with the reason. It tries again on a later request, no more than once every 10 seconds. After five failures in a row, the process exits so that Docker starts it again. The exact sequence and answers are in [Start and health](../reference/persistence.md#start-and-health). What the household does is in [Garnish won't start](../guides/maintenance.md#garnish-wont-start).

A data folder mounted a moment late, or a lock held for a moment, shouldn't need a person to restart the container. Docker restarts a process that exits, but not one that is only unhealthy. Giving up after a few tries hands the problem to the one thing that can start the server clean. A failed start remembered for the life of the process, as it once was, needs a person to clear it. Exiting on the first failure and retrying forever were also considered. No reason for passing them over is recorded.

## Why can't an older version open a newer database?

Migrations only go forward. Running an older build over columns it doesn't know was the one way to lose data without anyone noticing. So an older build refuses a database that a newer one has migrated, and its message names the copy to put back.

That copy exists because every migration of an existing database starts by copying the whole database into `backups/`. At the size of one household's database the copy is cheap, and it turns "the new version broke something" into a file to put back. Down migrations, a reverse step for every migration, were rejected: they would double the migrations, and none would run until the day it mattered. Only five copies are kept, and a failed start is retried every few seconds, so a copy kept on every try would soon push out the one from before the update. A try that applies no migration therefore keeps no copy: the database is unchanged and is its own copy. `test/db/migrations/migrate.test.ts` ("an update that half applies and then fails start after start…") checks that the copy from before the update survives. The cost is that going back after a migration also goes back to the moment of the copy. Anything the household did since is lost, which is why [Rolling back](../guides/maintenance.md#rolling-back) starts by keeping what you have. This is [The household's data outlives the app](principles.md) applied to updates.

## Failures are written down twice

Anything the household might later ask about is written as a line in the container's log and as a row that **Settings › Diagnostics** lists on any device. The row means nobody needs a terminal to see what went wrong. The log line still exists when the database is what failed. The recorder never throws, so failing to keep a record can't become a second failure. Nothing is sent to an outside service: Garnish serves one household on its own network, and everything stays in the one container.

Every row names the build that saw it. A browser's report names the browser's own build, which after an update can be older than the server's. The table keeps only the newest rows, so a loop failing on every request can't fill the disk. The rows aren't the household's data, so a backup leaves them out. The limits are in [Diagnostics](../reference/persistence.md#diagnostics).
