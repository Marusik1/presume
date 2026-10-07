[CmdletBinding()]
param(
    [string]$RepositoryRoot,
    [string]$BackupPath = $env:PREZUM_BACKUP_PATH,
    [string]$ApprovedBackupRoot = $env:PREZUM_APPROVED_BACKUP_ROOT,
    [string]$ManifestRoot,
    [string]$SensitivePluginHeaderProbePath
)

$ErrorActionPreference = 'Stop'
$schemaVersion = '1.0'

if ([string]::IsNullOrWhiteSpace($RepositoryRoot)) {
    $RepositoryRoot = Join-Path $PSScriptRoot '..\..'
}

$root = (Resolve-Path -LiteralPath $RepositoryRoot).Path
$donorRoot = Join-Path $root 'public_html'
if ([string]::IsNullOrWhiteSpace($ManifestRoot)) {
    $ManifestRoot = Join-Path $root 'migration\legacy-manifest'
}

if (-not (Test-Path -LiteralPath $donorRoot -PathType Container)) {
    throw "Legacy donor root is missing: $donorRoot"
}
$donorRoot = (Resolve-Path -LiteralPath $donorRoot).Path

function Assert-SafeManifestRoot {
    param([string]$CandidatePath, [string]$ReadOnlyDonorRoot)
    $normalizedCandidate = [System.IO.Path]::GetFullPath($CandidatePath).TrimEnd('\', '/')
    $normalizedDonorRoot = [System.IO.Path]::GetFullPath($ReadOnlyDonorRoot).TrimEnd('\', '/')
    Assert-ManifestRootDoesNotTraverseReparsePoint $normalizedCandidate $root
    $donorPrefix = $normalizedDonorRoot + [System.IO.Path]::DirectorySeparatorChar
    if ($normalizedCandidate.Equals($normalizedDonorRoot, [System.StringComparison]::OrdinalIgnoreCase) -or $normalizedCandidate.StartsWith($donorPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
        throw "ManifestRoot must be outside the read-only donor root: $normalizedDonorRoot"
    }
    return $normalizedCandidate
}

function Assert-ManifestRootDoesNotTraverseReparsePoint {
    param([string]$NormalizedCandidatePath, [string]$WorkspaceRoot)
    $ancestor = [System.IO.DirectoryInfo]::new($NormalizedCandidatePath)
    $normalizedWorkspaceRoot = [System.IO.Path]::GetFullPath($WorkspaceRoot).TrimEnd('\', '/')
    while ($null -ne $ancestor -and -not $ancestor.Exists) {
        $ancestor = $ancestor.Parent
    }
    while ($null -ne $ancestor) {
        if ($ancestor.FullName.TrimEnd('\', '/').Equals($normalizedWorkspaceRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
            break
        }
        if (($ancestor.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0) {
            throw "ManifestRoot must not traverse a reparse point: $($ancestor.FullName)"
        }
        $ancestor = $ancestor.Parent
    }
}

$manifestRoot = Assert-SafeManifestRoot $ManifestRoot $donorRoot

New-Item -ItemType Directory -Force -Path $manifestRoot | Out-Null

$generatedAt = [DateTime]::UtcNow.ToString('o')
$sourceRoot = 'public_html'
$excludedDirectoryPrefixes = @(
    'wp-content/cache/',
    'wp-content/uploads/',
    'wp-content/upgrade/',
    'wp-content/backup',
    'wp-content/ai1wm-backups/',
    'wp-content/wflogs/',
    'wp-content/debug.log'
)
$excludedExtensions = @(
    '.jpg', '.jpeg', '.png', '.gif', '.webp', '.avif', '.svg', '.pdf', '.mp4', '.mov', '.avi', '.mp3', '.wav', '.woff', '.woff2', '.ttf', '.otf', '.zip', '.7z', '.rar', '.tar', '.gz', '.bz2', '.xz', '.sql', '.dump', '.bak'
)
$candidateExtensions = @('.php', '.css', '.js', '.json', '.xml', '.html', '.htm', '.txt', '.md', '.ini', '.yml', '.yaml')
$sensitiveNamePattern = '(?i)(^|/)(wp-config\.php|\.env[^/]*|.*(?:credential|secret|token|password).*\.(?:php|json|ini|yml|yaml|txt))$'

function Get-DonorRelativePath {
    param([string]$FullName)
    return (($FullName.Substring($donorRoot.Length)).TrimStart('\', '/') -replace '\\', '/')
}

function Test-ExcludedPath {
    param([string]$RelativePath)
    $normalized = $RelativePath.ToLowerInvariant()
    foreach ($prefix in $excludedDirectoryPrefixes) {
        if ($normalized.StartsWith($prefix)) { return $true }
    }
    return ($excludedExtensions -contains [System.IO.Path]::GetExtension($normalized))
}

function Get-SafeSha256 {
    param([System.IO.FileInfo]$File, [string]$RelativePath)
    $extension = [System.IO.Path]::GetExtension($File.Name).ToLowerInvariant()
    if (($candidateExtensions -notcontains $extension) -or ($RelativePath -match $sensitiveNamePattern)) {
        return $null
    }
    return (Get-FileHash -Algorithm SHA256 -LiteralPath $File.FullName).Hash.ToLowerInvariant()
}

function Get-PluginHeader {
    param([System.IO.FileInfo]$File, [string]$RelativePath)
    if ($RelativePath -match $sensitiveNamePattern) {
        return $null
    }
    $lines = Get-Content -LiteralPath $File.FullName -TotalCount 200
    $text = $lines -join "`n"
    $values = @{}
    foreach ($header in @('Plugin Name', 'Version', 'Text Domain')) {
        if ($text -match "(?im)^\s*(?:\*\s*)?$([regex]::Escape($header))\s*:\s*(.+?)\s*$") {
            $values[$header] = $matches[1].Trim()
        }
    }
    return $values
}

function Write-Manifest {
    param([object]$Manifest, [string]$Path)
    $temporaryPath = "$Path.$PID.tmp"
    try {
        [System.IO.File]::WriteAllText($temporaryPath, ($Manifest | ConvertTo-Json -Depth 8), [System.Text.UTF8Encoding]::new($false))
        Move-Item -LiteralPath $temporaryPath -Destination $Path -Force
    }
    finally {
        if (Test-Path -LiteralPath $temporaryPath) {
            Remove-Item -LiteralPath $temporaryPath -Force
        }
    }
}

if (-not [string]::IsNullOrWhiteSpace($SensitivePluginHeaderProbePath)) {
    $probeFile = [System.IO.FileInfo]::new([System.IO.Path]::GetFullPath($SensitivePluginHeaderProbePath))
    $probeResult = Get-PluginHeader $probeFile ("wp-content/plugins/test/" + $probeFile.Name)
    if ($null -ne $probeResult) {
        throw 'Sensitive plugin-header probe was not rejected.'
    }
    Write-Output 'PASS: sensitive plugin-header probe rejected before content read.'
    exit 0
}

$allFiles = @(Get-ChildItem -LiteralPath $donorRoot -Force -File -Recurse | ForEach-Object {
    $relativePath = Get-DonorRelativePath $_.FullName
    if (-not (Test-ExcludedPath $relativePath)) { $_ }
})

$fileRecords = @($allFiles | Sort-Object FullName | ForEach-Object {
    $relativePath = Get-DonorRelativePath $_.FullName
    $sha256 = Get-SafeSha256 $_ $relativePath
    [ordered]@{
        relativePath = $relativePath
        extension = [System.IO.Path]::GetExtension($_.Name).ToLowerInvariant()
        bytes = [int64]$_.Length
        modifiedUtc = $_.LastWriteTimeUtc.ToString('o')
        classification = if ($relativePath -match $sensitiveNamePattern) { 'sensitive-config-exists-only' } elseif ($null -ne $sha256) { 'code-or-safe-config' } else { 'metadata-only' }
        sha256 = $sha256
    }
})

$fingerprintInput = @($fileRecords | ForEach-Object { "$($_.relativePath)|$($_.bytes)|$($_.modifiedUtc)" }) -join "`n"
$sourceRootFingerprint = [System.BitConverter]::ToString(([System.Security.Cryptography.SHA256]::Create()).ComputeHash([System.Text.Encoding]::UTF8.GetBytes($fingerprintInput))).Replace('-', '').ToLowerInvariant()

$pluginRoot = Join-Path $donorRoot 'wp-content\plugins'
$pluginRecords = @()
if (Test-Path -LiteralPath $pluginRoot -PathType Container) {
    $pluginRecords = @(Get-ChildItem -LiteralPath $pluginRoot -Force -Directory | Sort-Object Name | ForEach-Object {
        $pluginDirectory = $_
        $pluginFiles = @(Get-ChildItem -LiteralPath $pluginDirectory.FullName -Force -File -Filter '*.php' | Where-Object { $_.Name -notmatch '(?i)^(config|wp-config)\.php$' })
        $header = @{}
        foreach ($pluginFile in $pluginFiles) {
            $pluginRelativePath = Get-DonorRelativePath $pluginFile.FullName
            $candidate = Get-PluginHeader $pluginFile $pluginRelativePath
            if ($null -ne $candidate -and $candidate.ContainsKey('Plugin Name')) { $header = $candidate; break }
        }
        [ordered]@{
            sourcePointer = "public_html/wp-content/plugins/$($pluginDirectory.Name)"
            directory = $pluginDirectory.Name
            pluginName = if ($header.ContainsKey('Plugin Name')) { $header['Plugin Name'] } else { $pluginDirectory.Name }
            version = if ($header.ContainsKey('Version')) { $header['Version'] } else { $null }
            textDomain = if ($header.ContainsKey('Text Domain')) { $header['Text Domain'] } else { $null }
            classification = if ($header.ContainsKey('Plugin Name')) { 'plugin-header-confirmed' } else { 'plugin-directory-only' }
        }
    })
}

$themeRoot = Join-Path $donorRoot 'wp-content\themes'
$themeRecords = @()
if (Test-Path -LiteralPath $themeRoot -PathType Container) {
    $themeRecords = @(Get-ChildItem -LiteralPath $themeRoot -Force -Directory | Sort-Object Name | ForEach-Object {
        $style = Join-Path $_.FullName 'style.css'
        $styleHash = if (Test-Path -LiteralPath $style -PathType Leaf) { (Get-FileHash -Algorithm SHA256 -LiteralPath $style).Hash.ToLowerInvariant() } else { $null }
        [ordered]@{
            sourcePointer = "public_html/wp-content/themes/$($_.Name)"
            directory = $_.Name
            styleCssPresent = (Test-Path -LiteralPath $style -PathType Leaf)
            styleCssSha256 = $styleHash
            classification = if (Test-Path -LiteralPath $style -PathType Leaf) { 'theme-style-confirmed' } else { 'theme-directory-only' }
        }
    })
}

$backup = [ordered]@{
    schemaVersion = $schemaVersion
    sourceRoot = $sourceRoot
    generatedAtUtc = $generatedAt
    sourceRootFingerprint = $sourceRootFingerprint
    availability = 'unavailable'
    sourcePointer = $null
    bytes = $null
    sha256 = $null
    modifiedUtc = $null
    classification = 'no-approved-backup-path-configured'
}
if (-not [string]::IsNullOrWhiteSpace($BackupPath)) {
    if ([string]::IsNullOrWhiteSpace($ApprovedBackupRoot) -or -not (Test-Path -LiteralPath $ApprovedBackupRoot -PathType Container)) {
        $backup.availability = 'blocked'
        $backup.classification = 'backup-path-not-in-approved-readonly-location'
    }
    else {
        $approvedRoot = (Resolve-Path -LiteralPath $ApprovedBackupRoot).Path.TrimEnd('\', '/')
        $backupItem = Get-Item -LiteralPath $BackupPath -Force -ErrorAction SilentlyContinue
        $isWithinApprovedRoot = $null -ne $backupItem -and $backupItem.FullName.StartsWith($approvedRoot + [System.IO.Path]::DirectorySeparatorChar, [System.StringComparison]::OrdinalIgnoreCase)
        $isReadOnly = $isWithinApprovedRoot -and (($backupItem.Attributes -band [System.IO.FileAttributes]::ReadOnly) -ne 0)
        if ($null -eq $backupItem -or $backupItem.PSIsContainer -or -not $isWithinApprovedRoot) {
            $backup.availability = 'blocked'
            $backup.classification = 'backup-path-not-in-approved-readonly-location'
        }
        elseif (-not $isReadOnly) {
            $backup.availability = 'blocked'
            $backup.classification = 'approved-backup-file-is-not-readonly'
        }
        else {
            $relativeBackupPath = $backupItem.FullName.Substring($approvedRoot.Length).TrimStart('\', '/') -replace '\\', '/'
            $backup.availability = 'available'
            $backup.sourcePointer = "approved-backup:$relativeBackupPath"
            $backup.bytes = [int64]$backupItem.Length
            $backup.sha256 = (Get-FileHash -Algorithm SHA256 -LiteralPath $backupItem.FullName).Hash.ToLowerInvariant()
            $backup.modifiedUtc = $backupItem.LastWriteTimeUtc.ToString('o')
            $backup.classification = 'approved-readonly-backup-metadata-only'
        }
    }
}

$common = [ordered]@{ schemaVersion = $schemaVersion; sourceRoot = $sourceRoot; generatedAtUtc = $generatedAt; sourceRootFingerprint = $sourceRootFingerprint }
$filesManifest = [ordered]@{ schemaVersion = $common.schemaVersion; sourceRoot = $common.sourceRoot; generatedAtUtc = $common.generatedAtUtc; sourceRootFingerprint = $common.sourceRootFingerprint; excludedDirectoryPrefixes = $excludedDirectoryPrefixes; excludedExtensions = $excludedExtensions; sensitiveConfigContentRead = $false; files = $fileRecords }
$pluginsManifest = [ordered]@{ schemaVersion = $common.schemaVersion; sourceRoot = $common.sourceRoot; generatedAtUtc = $common.generatedAtUtc; sourceRootFingerprint = $common.sourceRootFingerprint; pluginCount = @($pluginRecords).Count; plugins = $pluginRecords }
$themeManifest = [ordered]@{ schemaVersion = $common.schemaVersion; sourceRoot = $common.sourceRoot; generatedAtUtc = $common.generatedAtUtc; sourceRootFingerprint = $common.sourceRootFingerprint; themeCount = @($themeRecords).Count; themes = $themeRecords }
$summaryManifest = [ordered]@{ schemaVersion = $common.schemaVersion; sourceRoot = $common.sourceRoot; generatedAtUtc = $common.generatedAtUtc; sourceRootFingerprint = $common.sourceRootFingerprint; scriptVersion = '1.0'; fileCount = @($fileRecords).Count; pluginCount = @($pluginRecords).Count; themeCount = @($themeRecords).Count; sensitiveConfigContentRead = $false; artifacts = @('files.json', 'plugins.json', 'theme.json', 'backup.json', 'summary.json') }

Write-Manifest $filesManifest (Join-Path $manifestRoot 'files.json')
Write-Manifest $pluginsManifest (Join-Path $manifestRoot 'plugins.json')
Write-Manifest $themeManifest (Join-Path $manifestRoot 'theme.json')
Write-Manifest $backup (Join-Path $manifestRoot 'backup.json')
Write-Manifest $summaryManifest (Join-Path $manifestRoot 'summary.json')

Write-Output "PASS: inventory complete; files=$($fileRecords.Count); plugins=$($pluginRecords.Count); themes=$($themeRecords.Count); backup=$($backup.availability)"
