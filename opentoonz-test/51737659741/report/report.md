menubar templates: /home/runner/.config/OpenToonz/stuff/profiles/layouts/menubar.xml /home/runner/.config/OpenToonz/stuff/profiles/layouts/rooms/Default/menubar_template.xml /home/runner/.config/OpenToonz/stuff/profiles/layouts/rooms/StudioGhibli/menubar_template.xml 
## OpenToonz render test, 2026-12-25T06:14:36Z
binaries: OpenToonz lzocompress lzodecompress opentoonz tcleanup tcomposer tconverter tfarmcontroller tfarmserver 
drawings: pose.0001.png pose.0002.png pose.0003.png 
library dirs: /opt/opentoonz/lib/opentoonz:

### script (display photographed every 15 s)
```
[ThemeManager:::preloadIconMetadata] STARTED with path: ":/icons"
PulseAudioService: pa_context_connect() failed
PulseAudioService: pa_context_connect() failed
plugin search directory:/home/runner/.config/OpenToonz/stuff/plugins
walkDirectory_: /home/runner/.config/OpenToonz/stuff/plugins
===== PluginLoadController::finished() =====
script: start
script: level Raster level (pose, 3 frames)
script: frames 36, columns 1
create context:0x7f180403cdd0 [thread:0xfeffe640]
script: saved scene
```
ran 242 s
visible windows:
script frames: 0
scene saved: drwxr-xr-x 3 runner runner  4096 Dec 25 06:14 . drwxr-xr-x 8 runner runner  4096 Dec 25 06:14 .. drwxrwxrwx 2 runner runner  4096 Dec 25 06:14 sceneIcons -rw-r--r-- 1 runner runner 14008 Dec 25 06:14 test.tnz 

### tcomposer
```
Usage error: too many arguments
usage: /opt/opentoonz/bin/tcomposer -help
       /opt/opentoonz/bin/tcomposer -release
       /opt/opentoonz/bin/tcomposer -version
       /opt/opentoonz/bin/tcomposer srcName [ -o dstName ] [ -range from to | -frame fr ] [ -step n ] [ -shrink n ] [ -multimedia n ] [ -farm data ] [ -id n ] [ -nthreads n ] [ -maxtilesize n ] [ -tmsg val ] [ -TOONZROOT folderpath ] [ -TOONZCONFIG folderpath ] [ -TOONZFXPRESETS folderpath ] [ -TOONZLIBRARY folderpath ] [ -TOONZPROFILES folderpath ] [ -TOONZPROJECTS folderpath ] [ -TOONZSTUDIOPALETTE folderpath ]

```
exit 1, 0 s
tcomposer frames: 0

### tcomposer-offscreen
```
Usage error: too many arguments
usage: /opt/opentoonz/bin/tcomposer -help
       /opt/opentoonz/bin/tcomposer -release
       /opt/opentoonz/bin/tcomposer -version
       /opt/opentoonz/bin/tcomposer srcName [ -o dstName ] [ -range from to | -frame fr ] [ -step n ] [ -shrink n ] [ -multimedia n ] [ -farm data ] [ -id n ] [ -nthreads n ] [ -maxtilesize n ] [ -tmsg val ] [ -TOONZROOT folderpath ] [ -TOONZCONFIG folderpath ] [ -TOONZFXPRESETS folderpath ] [ -TOONZLIBRARY folderpath ] [ -TOONZPROFILES folderpath ] [ -TOONZPROJECTS folderpath ] [ -TOONZSTUDIOPALETTE folderpath ]

```
exit 1, 0 s
tcomposer offscreen frames: 0
blur frames: 0
cache hit: true

### Flathub package

DWANGO Co., Ltd. - 2D animation

          ID: io.github.OpenToonz
         Ref: app/io.github.OpenToonz/x86_64/stable
        Arch: x86_64
      Branch: stable
     Version: 1.8.0
     License: BSD-3-Clause
      Origin: flathub
  Collection: org.flathub.Stable
Installation: system
bin:
 (flatpak run:8469): dconf-CRITICAL **: 06:19:46.415: unable to create file '/run/user/1001/dconf/user': Permission denied.  dconf will not work properly.  (flatpak run:8469): dconf-CRITICAL **: 06:19:46.415: unable to create file '/run/user/1001/dconf/user': Permission denied.  dconf will not work properly. OpenToonz ffmpeg ffprobe lzocompress lzodecompress opentoonz tcleanup tcomposer tconverter tfarmcontroller tfarmserver 