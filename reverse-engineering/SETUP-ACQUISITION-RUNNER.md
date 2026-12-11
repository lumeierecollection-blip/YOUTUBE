# One-time setup: the "video-acquisition" Windows runner

Purpose: let GitHub Actions download YouTube references from **your** network (GitHub's servers are refused by YouTube's bot check). The runner does **only** acquisition + file validation. Transcription, OCR, visual/audio analysis, report and reviewer all stay on GitHub-hosted runners. You register and start it once; you never download videos by hand.

No YouTube cookies, no account logins, no tokens in files. The only secret involved is GitHub's one-time registration token, typed into your own PowerShell window.

## Security model (read first)
- Registering a self-hosted runner means workflow code from this repository executes on your PC. Anyone with **write access** to this repo can trigger it (push to a `claude/**` or `reverse/**` branch, or run the workflow). Keep collaborators minimal.
- **Fork/PR code must never reach the PC.** Nothing here uses `pull_request` triggers, and `re-acquire.yml` refuses `pull_request*` events and other owners. Also do this once: GitHub -> repo **Settings -> Actions -> General -> Fork pull request workflows from outside collaborators -> "Require approval for all outside collaborators"**.
- The runner runs as a dedicated **standard** Windows user (`ytrunner`, not an administrator). Admin rights are used once, only to install the service.
- The workflow deletes its downloaded media from the PC after every run (the verified file lives in the GitHub artifact).

## 1. Dedicated restricted account (PowerShell as Administrator, once)
```powershell
$pw = Read-Host -AsSecureString "Choose a password for the ytrunner account"
New-LocalUser -Name ytrunner -Password $pw -PasswordNeverExpires -UserMayNotChangePassword -Description "GitHub video-acquisition runner"
# Not added to Administrators: leave it that way.
New-Item -ItemType Directory C:\actions-runner | Out-Null
icacls C:\actions-runner /grant "ytrunner:(OI)(CI)M" | Out-Null
```

## 2. Prerequisites, machine-wide (same Administrator PowerShell)
```powershell
winget install -e --id Python.Python.3.12 --scope machine
winget install -e --id Git.Git
winget install -e --id Gyan.FFmpeg
winget install -e --id DenoLand.Deno      # JavaScript runtime that yt-dlp needs for YouTube
# bash from Git must come BEFORE Windows' System32\bash.exe (WSL) on PATH:
[Environment]::SetEnvironmentVariable('Path', 'C:\Program Files\Git\bin;' + [Environment]::GetEnvironmentVariable('Path','Machine'), 'Machine')
```
**Close PowerShell and open a new Administrator PowerShell** (so PATH reloads), then:
```powershell
python -m pip install -U "yt-dlp[default]"
```
Check everything (script is in the repo, `reverse-engineering/scripts/windows-preflight.ps1`; or copy its contents):
```powershell
powershell -ExecutionPolicy Bypass -File .\windows-preflight.ps1
```
It must print `ALL OK`.

## 3. Register the runner (GitHub UI, then PowerShell as Administrator)
1. In a browser open the repository: **https://github.com/lumeierecollection-blip/YOUTUBE**
2. **Settings** (top tab) -> **Actions** (left menu) -> **Runners** -> green button **New self-hosted runner**.
3. Select **Runner image: Windows**, **Architecture: x64**.
4. The page shows a **Download** block and a **Configure** block with a one-time token. In PowerShell run the **Download** commands exactly as shown, from inside `C:\actions-runner` (`cd C:\actions-runner` first). The versions/hashes on that page are the current ones - use them, not any copy.
5. Do **not** run the page's plain `./config.cmd ...` line. Run this instead (paste the token from the page; use the `ytrunner` password from step 1):
```powershell
cd C:\actions-runner
.\config.cmd --url https://github.com/lumeierecollection-blip/YOUTUBE --token <TOKEN-FROM-THE-PAGE> `
  --name acq-win --labels video-acquisition --work _work `
  --runasservice --windowslogonaccount ".\ytrunner" --windowslogonpassword "<ytrunner password>" --unattended
```
   - Label: **video-acquisition** (GitHub also adds `self-hosted`, `Windows`, `X64` automatically; the workflow requires all four).
   - `--runasservice` installs it as a Windows service running as `ytrunner`, set to start automatically with the PC. That is "start it once": it starts now and after every reboot.
6. Start it (if config did not already):
```powershell
Start-Service "actions.runner.*"
Get-Service "actions.runner.*"        # Status must be Running
```

## 4. Verify GitHub sees it
GitHub -> repo **Settings -> Actions -> Runners**: **acq-win** with labels `self-hosted, Windows, X64, video-acquisition` and status **Idle** (green dot). "Offline" means the service is stopped or the PC cannot reach github.com.
Then tell me "runner registered" and I will run the real end-to-end test and report the results.

## Stop, pause or remove
- Stop (pause): `Stop-Service "actions.runner.*"` (runs queue and the watchdog reports "waiting for the runner"). Start again with `Start-Service`.
- Unregister completely: GitHub -> **Settings -> Actions -> Runners -> acq-win -> Remove** shows a removal token, then
```powershell
cd C:\actions-runner
.\config.cmd remove --token <REMOVAL-TOKEN>     # also uninstalls the service
Remove-LocalUser ytrunner
Remove-Item -Recurse -Force C:\actions-runner
```

## What happens when the runner is offline
`re-pipeline.yml` starts a watchdog on a GitHub-hosted runner. If no runner takes the acquisition job within `queue_timeout_min` (default 10), it writes "ACQUISITION IS WAITING FOR THE RUNNER", cancels the run, and nothing is analysed or substituted. Start the runner and use **Re-run all jobs** on that run.
