# Checks the Windows PC is ready to be the video-acquisition runner. Changes nothing. Run in PowerShell.
$ok = $true
function Check($name, $cond, $hint) { if ($cond) { Write-Host "OK    $name" } else { Write-Host "FAIL  $name  -> $hint"; $script:ok = $false } }
Check "python 3.10+" ((python --version 2>&1) -match "Python 3\.(1[0-9]|[2-9][0-9])") "install Python 3.12 (winget install -e --id Python.Python.3.12 --scope machine)"
Check "yt_dlp module" ((python -c "import yt_dlp;print(yt_dlp.version.__version__)" 2>$null) -match "^\d{4}\.") "python -m pip install -U ""yt-dlp[default]"""
Check "ffmpeg" ([bool](Get-Command ffmpeg -ErrorAction SilentlyContinue)) "winget install -e --id Gyan.FFmpeg, then open a NEW shell"
Check "ffprobe" ([bool](Get-Command ffprobe -ErrorAction SilentlyContinue)) "comes with Gyan.FFmpeg"
Check "deno or node (YouTube JS runtime)" ([bool](Get-Command deno -ErrorAction SilentlyContinue) -or [bool](Get-Command node -ErrorAction SilentlyContinue)) "winget install -e --id DenoLand.Deno"
$b = (Get-Command bash -ErrorAction SilentlyContinue).Source
Check "bash is Git's (not WSL System32)" ($b -and $b -match "Git") "put C:\Program Files\Git\bin first on the machine PATH (see setup step 2); found: $b"
Check "ytrunner exists and is not an administrator" ((Get-LocalUser ytrunner -ErrorAction SilentlyContinue) -and -not ((Get-LocalGroupMember Administrators -ErrorAction SilentlyContinue).Name -match "ytrunner")) "see setup step 1"
Check "github.com reachable" ((Test-NetConnection github.com -Port 443 -WarningAction SilentlyContinue).TcpTestSucceeded) "check firewall/proxy"
Check "youtube.com reachable (connection test only, nothing downloaded)" ((Test-NetConnection www.youtube.com -Port 443 -WarningAction SilentlyContinue).TcpTestSucceeded) "check firewall/proxy"
if ($ok) { Write-Host "ALL OK" } else { Write-Host "NOT READY - fix the FAIL lines above"; exit 1 }
