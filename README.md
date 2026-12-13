# fed monster (github pages version)

Static version of the fed monster music player, served at https://siplord.github.io

## Adding songs

1. Put the audio file (mp3, wav, ogg, flac, m4a or aac) in the `music` folder.
2. Run `powershell -ExecutionPolicy Bypass -File update-songs.ps1` to rebuild `songs.json`.
3. Optionally list it in `assets/json/favorites.json`.
4. Commit and push. The site updates within a minute or two.

Keep each file under 100 MB (GitHub's limit). MP3 is best; WAV files are large.
