[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidateNotNullOrEmpty()]
    [string]$Target,

    [switch]$Apply,
    [switch]$Force
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$repoRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
$manifestPath = Join-Path $PSScriptRoot 'SKILLSET_MANIFEST.json'
if (-not (Test-Path -LiteralPath $manifestPath -PathType Leaf)) {
    throw "Manifest not found: $manifestPath"
}
$manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
if ($manifest.manifestVersion -ne 1 -or $manifest.skillSet -ne 'orion-rust-skills') {
    throw 'Unsupported skill manifest.'
}
if (@($manifest.skills).Count -ne 10) {
    throw 'Expected exactly ten manifest entries.'
}

$sourceRoot = [IO.Path]::GetFullPath((Join-Path $repoRoot $manifest.sourceDirectory))
$sourcePrefix = $repoRoot.TrimEnd([IO.Path]::DirectorySeparatorChar) + [IO.Path]::DirectorySeparatorChar
if (-not $sourceRoot.StartsWith($sourcePrefix, [StringComparison]::OrdinalIgnoreCase)) {
    throw 'Manifest sourceDirectory must resolve inside the repository root.'
}
$targetPath = (Resolve-Path -LiteralPath $Target -ErrorAction Stop).Path
if (-not (Test-Path -LiteralPath (Join-Path $targetPath '.git'))) {
    throw "Target is not a Git checkout/worktree: $targetPath"
}

$plans = @()
$names = @{}
foreach ($entry in $manifest.skills) {
    $name = [string]$entry.name
    if ($name -notmatch '^[a-z0-9]+(?:-[a-z0-9]+)*$' -or $names.ContainsKey($name)) {
        throw "Invalid or duplicate skill name in manifest: $name"
    }
    $names[$name] = $true
    if ([string]$entry.version -ne [string]$manifest.skillSetVersion -or [string]$entry.sha256 -notmatch '^[0-9a-f]{64}$') {
        throw "Invalid version or SHA-256 in manifest for $name"
    }

    $sourceFile = Join-Path (Join-Path $sourceRoot $name) 'SKILL.md'
    if (-not (Test-Path -LiteralPath $sourceFile -PathType Leaf)) {
        throw "Canonical skill is missing: $sourceFile"
    }
    $sourceHash = (Get-FileHash -LiteralPath $sourceFile -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($sourceHash -ne [string]$entry.sha256) {
        throw "Canonical hash mismatch for $name; update only after review and version bump."
    }

    $targetFile = Join-Path (Join-Path (Join-Path $targetPath '.agents/skills') $name) 'SKILL.md'
    $status = 'MISSING'
    if (Test-Path -LiteralPath $targetFile -PathType Leaf) {
        $targetHash = (Get-FileHash -LiteralPath $targetFile -Algorithm SHA256).Hash.ToLowerInvariant()
        if ($targetHash -eq $sourceHash) { $status = 'MATCH' } else { $status = 'MISMATCH' }
    }
    $plans += [pscustomobject]@{
        Name = $name
        Version = [string]$entry.version
        Source = $sourceFile
        Target = $targetFile
        Hash = $sourceHash
        Status = $status
    }
}

$plans | ForEach-Object { '{0,-28} {1,-8} {2}' -f $_.Name, $_.Status, $_.Version }
$conflicts = @($plans | Where-Object { $_.Status -eq 'MISMATCH' })
$missing = @($plans | Where-Object { $_.Status -eq 'MISSING' })
if (-not $Apply) {
    if ($conflicts.Count -gt 0 -or $missing.Count -gt 0) { exit 1 }
    Write-Output "Verified $($plans.Count) skills in $targetPath; no files changed."
    exit 0
}
if ($conflicts.Count -gt 0 -and -not $Force) {
    throw 'Target has differing skill files. No files were copied. Review them, then use -Apply -Force only if replacement is intended.'
}

foreach ($item in $plans | Where-Object { $_.Status -ne 'MATCH' }) {
    $skillDir = Split-Path -Parent $item.Target
    foreach ($path in @((Join-Path $targetPath '.agents'), (Join-Path $targetPath '.agents/skills'), $skillDir, $item.Target)) {
        if (Test-Path -LiteralPath $path) {
            $attributes = (Get-Item -LiteralPath $path -Force).Attributes
            if (($attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) {
                throw "Refusing to write through a reparse point: $path"
            }
        }
    }
    New-Item -ItemType Directory -Path $skillDir -Force | Out-Null
    Copy-Item -LiteralPath $item.Source -Destination $item.Target -Force
    $copiedHash = (Get-FileHash -LiteralPath $item.Target -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($copiedHash -ne $item.Hash) { throw "Post-copy hash mismatch for $($item.Name)" }
    Write-Output "Copied $($item.Name)@$($item.Version)"
}
Write-Output "Verified $($plans.Count) skills in $targetPath. No files were deleted."
