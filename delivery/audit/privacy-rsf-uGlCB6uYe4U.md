# RSF privacy investigation — `UglCB6uYe4U` (2026-12-29)

## Current status (NOT PRIVATE)
- Video: `UglCB6uYe4U` — "Why Did an Astronomer Write 'Wow!' on This Printout?" (Red Space Facts duplicate)
- oEmbed: `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=UglCB6uYe4U&format=json` => HTTP 200 (publicly embeddable) at audit time.
- Thumbnail: `https://i.ytimg.com/vi/UglCB6uYe4U/hqdefault.jpg` => HTTP 200.
- Original `fW2BCpIho6M` oEmbed 403 / thumbnail 404 (consistent with private).
- GitHub Actions evidence (run 52415185987, job privacy_fix, artifact `privacy-report`): before public; `videos.update` failed 403 `insufficientPermissions` / `ACCESS_TOKEN_SCOPE_INSUFFICIENT`; after readback public.

Run: https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/52415185987
Job: https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/52415185987/job/162136817091

## Credential / scope (exact, names only)
- Secret names used by automation: `RED_SPACE_FACTS_CLIENT_ID`, `RED_SPACE_FACTS_CLIENT_SECRET`, `RED_SPACE_FACTS_REFRESH_TOKEN`.
- The access token obtained from this refresh token can read channel/video metadata (`videos.list` succeeded) but cannot call `videos.update`.
- Missing scope for privacy flip via YouTube Data API v3 `videos.update`: `https://www.googleapis.com/auth/youtube.force-ssl` (or equivalent YouTube manage scope that authorizes video updates). Error proves insufficient scope, not wrong channel.

## Required owner-side action (YouTube Studio; do now)
1. Sign into YouTube Studio as the Red Space Facts channel owner/manager.
2. Content -> locate video ID `UglCB6uYe4U` ("Why Did an Astronomer Write 'Wow!' on This Printout?", duplicate/public).
3. Visibility -> set **Private** -> Save.
4. Recheck visibility is Private in Studio and recheck oEmbed returns non-200 while signed out.

## Required owner-side API credential fix (after/for automation)
- Re-mint OAuth refresh token for Red Space Facts with scope including `https://www.googleapis.com/auth/youtube.force-ssl` (plus upload scopes already used).
- Update GitHub secrets `RED_SPACE_FACTS_CLIENT_ID/SECRET/REFRESH_TOKEN` (values not recorded here).
- Re-run a privacy-only verification that reads back `privacyStatus=private`.

## Safety
- No credentials/tokens exposed.
- Do not claim private until readback confirms.
