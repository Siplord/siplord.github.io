# Rebuilds songs.json from the files in the music folder.
# Run this after adding or removing songs, then commit and push.
#   powershell -ExecutionPolicy Bypass -File update-songs.ps1

$root  = $PSScriptRoot
$music = Join-Path $root 'music'
$exts  = 'mp3', 'wav', 'ogg', 'flac', 'm4a', 'aac'

function Format-Size([long]$bytes) {
    $units = 'B', 'KB', 'MB', 'GB'; $s = [double]$bytes; $i = 0
    while ($s -ge 1024 -and $i -lt $units.Count - 1) { $s /= 1024; $i++ }
    '{0} {1}' -f [math]::Round($s, 1), $units[$i]
}

$shell = New-Object -ComObject Shell.Application
$songs = foreach ($file in Get-ChildItem $music -Recurse -File | Where-Object { $exts -contains $_.Extension.TrimStart('.').ToLower() }) {
    # Windows reads the real length from the file (column 27 = Length, hh:mm:ss)
    $folder   = $shell.Namespace($file.DirectoryName)
    $length   = $folder.GetDetailsOf($folder.ParseName($file.Name), 27)
    $duration = 'unknown'
    if ($length -match '^(\d+):(\d+):(\d+)$') {
        $mins = [int]$Matches[1] * 60 + [int]$Matches[2]
        $duration = '{0}:{1:D2}' -f $mins, [int]$Matches[3]
    }
    [ordered]@{
        name      = $file.BaseName
        path      = $file.FullName.Substring($music.Length + 1).Replace('\', '/')
        extension = $file.Extension.TrimStart('.').ToLower()
        size      = Format-Size $file.Length
        duration  = $duration
        modified  = [int][double]::Parse((Get-Date $file.LastWriteTimeUtc -UFormat %s))
    }
}

$json = ConvertTo-Json @($songs) -Depth 3
[IO.File]::WriteAllText((Join-Path $root 'songs.json'), $json, [Text.UTF8Encoding]::new($false))
Write-Host "songs.json updated: $(@($songs).Count) song(s)"
