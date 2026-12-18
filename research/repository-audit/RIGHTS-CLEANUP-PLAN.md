# Rights cleanup plan: third-party media in the public repository

Status: prepared, not applied to `main`. Owner authorisation is needed for steps 3 to 5. Nothing here changes `main` history or repository visibility.

Evidence: `RIGHTS-RISK-REGISTER.md` (risk classes) and `data/provenance/removed-media-manifest.json` (every affected file: path, size, blob SHA, risk class, introducing commit, date). The manifest was built from the GitHub tree API for `main` and `git log --diff-filter=A` for the introducing commits.

## 1. Affected files and where they sit in history

120 files, 321.3 MB.

| Class | Introducing commit | Date | Files | Size |
|---|---|---|---|---|
| R1 | `74e3297b` | 2026-11-28 | 14 | 15.0 MB |
| R1 | `3a617b15` | 2026-11-28 | 33 | 16.1 MB |
| R1 | `63ef4f7a` | 2026-11-28 | 19 | 19.2 MB |
| R1 | `2b0b1807` | 2026-11-28 | 3 | 1.2 MB |
| R1 | `446d0014` | 2026-11-28 | 7 | 7.8 MB |
| R1 | `41387890` | 2026-11-28 | 21 | 13.2 MB |
| R1 | `3295a284` | 2026-11-29 | 1 | 0.8 MB |
| R2 | `47630afa` | 2026-11-22 | 3 | 99.2 MB |
| R3 | `159ac9ff` | 2026-10-07 | 18 | 143.0 MB |
| R4 | `6a9ad0ec` | 2026-11-01 | 1 | 5.8 MB |

Total: 120 files, 321.3 MB.

Class meanings: R1 = 98 ripped club-highlight clips (`channels/rival-lines/episodes/*/footage`). R2 = penalties episode files with no rights record. R3 = reference clips under `research/`. R4 = a film-named file in `qa-queues-1/rejected`.

Note on `3a617b15`: its message says the clips were committed as plain mp4 after the owner chose to skip encryption. Earlier commits on the same paths may therefore hold encrypted copies. The history rewrite must check both forms.

The blobs also exist on any other branch that contains these commits. `main` alone is not the whole exposure. The repository has 408 branches; the history rewrite has to cover all refs.

## 2. Step 1, branch cleanup (prepared on `cleanup/remove-unlicensed-media`)

- Remove the 120 files from the tree. Keep every `footage.json`, inventory file and source record. They are the provenance and source record.
- Keep `data/provenance/removed-media-manifest.json` so each removed item stays traceable by path and blob SHA.
- Add `.gitignore` rules for video files in the affected folders.
- Add a CI check (`.github/workflows/block-unreviewed-media.yml`) that fails a pull request or push that adds `*.mp4`, `*.mov`, `*.webm`, `*.mkv` or `*.m4v` outside an allow-list. The allow-list is `data/provenance/media-allowlist.txt`: one path glob per line, each with a provenance record. Anything not listed fails. It is seeded with the remaining 40 video files as `unverified-own`, to be checked one by one.
- Preserved on purpose: the owner's own renders, generated media, licensed and Commons-sourced assets (risk class R5, about 80 MB), and all code and metadata.

Removal from the tip does not remove the files from clones, forks or history. It stops the repo from serving them as current content and stops new production using them.

## 3. Step 2, access (owner decision, recommended now)

Recommend restricting public access to the repository temporarily, until step 4 is done. Visibility alone does not resolve any copyright question: it limits further copying from the repo, it does not undo past copying and does not give a licence. I have not changed visibility.

## 4. Step 3, history rewrite plan (owner authorisation required; NOT run)

1. Freeze pushes. Tell collaborators.
2. Make a full mirror backup: `git clone --mirror`.
3. In a fresh mirror clone, run `git filter-repo --invert-paths` with the exact paths from the manifest (or `--path-glob` for the four patterns), plus `--strip-blobs-with-ids` using the blob SHAs from the manifest, so renamed copies are caught too.
4. Check the result: no video blob from the manifest remains in any ref; `git count-objects -vH` drops by about 320 MB; legitimate assets (class R5) still present.
5. Force-push all rewritten refs. This changes every commit SHA after the first affected commit. Open pull requests and run IDs that name old SHAs will point at objects that no longer exist on the branch.
6. Ask GitHub Support to purge cached views and unreachable objects, and to remove the PR refs (`refs/pull/*`), which keep the old objects reachable even after a force-push. Without this the files stay fetchable by SHA.
7. Every clone and fork must be deleted and re-cloned. Forks held by others are outside our control.
8. If any of the material is the subject of a takedown notice, answer that process separately.

Risks: destroys the link between old SHAs, workflow run history and this branch's recorded hashes. Do this only after `rebuild/reference-first` is merged or rebased, or re-record the hashes afterwards.

## 5. Step 4, replace the sourcing

New Rival Lines footage goes through the provenance record per asset (`schemas/shot-provenance.schema.json`) and the priority order in `research/rival-lines/FOOTAGE-SOURCING-STRATEGY.md`. The old per-episode clips are not used in new production.

## 6. What I need from the owner

1. Authorise or decline the temporary access restriction.
2. Authorise or decline merging `cleanup/remove-unlicensed-media` into `main`.
3. Authorise or decline the history rewrite in step 3.
4. Say whether any of the 98 clips has a licence or agreement. If so, give the evidence and I will reclassify it.
