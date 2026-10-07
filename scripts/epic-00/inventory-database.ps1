[CmdletBinding()]
param(
    [string]$RepositoryRoot,
    [string]$DatabaseMetadataPath = $env:PREZUM_DATABASE_METADATA_PATH,
    [string]$ApprovedMetadataRoot = $env:PREZUM_APPROVED_DATABASE_METADATA_ROOT
)

$ErrorActionPreference = 'Stop'
$schemaVersion = '1.0'
$allowedClassifications = @('verified', 'needs_review', 'missing', 'conflicting', 'deprecated_remove')
$safeRecordFields = @('sourceId', 'contentType', 'slug', 'title', 'publicationStatus', 'parentId', 'relationshipIds', 'attachmentIds', 'menuRelationships', 'sourcePointer', 'classification', 'confidence', 'reviewState')

if ([string]::IsNullOrWhiteSpace($RepositoryRoot)) {
    $RepositoryRoot = Join-Path $PSScriptRoot '..\..'
}
$root = (Resolve-Path -LiteralPath $RepositoryRoot).Path
$donorRoot = Join-Path $root 'public_html'
$manifestRoot = Join-Path $root 'migration\legacy-manifest'

function Write-Manifest {
    param([object]$Manifest, [string]$Path)
    $temporaryPath = "$Path.$PID.tmp"
    try {
        [System.IO.File]::WriteAllText($temporaryPath, ($Manifest | ConvertTo-Json -Depth 12), [System.Text.UTF8Encoding]::new($false))
        Move-Item -LiteralPath $temporaryPath -Destination $Path -Force
    }
    finally {
        if (Test-Path -LiteralPath $temporaryPath) { Remove-Item -LiteralPath $temporaryPath -Force }
    }
}

function Assert-AllowedProperties {
    param([object]$Value, [string[]]$Allowed, [string]$Context)
    if ($null -eq $Value -or $Value -isnot [pscustomobject]) { throw "$Context must be an object." }
    foreach ($name in @($Value.PSObject.Properties.Name)) {
        if ($Allowed -notcontains $name) { throw "$Context contains prohibited non-allow-listed field '$name'." }
    }
}

function Assert-NoProhibitedData {
    param([object]$Value, [string]$Context = 'metadata')
    if ($null -eq $Value) { return }
    if ($Value -is [pscustomobject]) {
        foreach ($property in @($Value.PSObject.Properties)) {
            if ($property.Name -match '^(?i:body|content|raw|rawcontent|password|token|secret|credential|authorization|cookie|session)$') {
                throw "$Context contains prohibited field '$($property.Name)'."
            }
            Assert-NoProhibitedData $property.Value "$Context.$($property.Name)"
        }
        return
    }
    if ($Value -is [System.Collections.IDictionary]) {
        foreach ($key in @($Value.Keys)) {
            if ([string]$key -match '^(?i:body|content|raw|rawcontent|password|token|secret|credential|authorization|cookie|session)$') { throw "$Context contains prohibited field '$key'." }
            Assert-NoProhibitedData $Value[$key] "$Context.$key"
        }
        return
    }
    if ($Value -is [System.Collections.IEnumerable] -and $Value -isnot [string]) {
        foreach ($item in $Value) { Assert-NoProhibitedData $item $Context }
    }
}

function Get-SafeString {
    param([object]$Value, [string]$Field, [int]$MaximumLength, [string]$Pattern = '.+')
    if ($Value -isnot [string]) { throw "Unsafe ${Field}: expected a scalar string." }
    if ($Value.Length -lt 1 -or $Value.Length -gt $MaximumLength -or $Value -match '[\x00-\x1F\x7F]' -or $Value -notmatch "^$Pattern`$") { throw "Unsafe $Field value." }
    if ($Value -match '(?i)(password\s*[=:]|api[_-]?key\s*[=:]|secret\s*[=:]|bearer\s+[a-z0-9._-]+)') { throw "Unsafe $Field contains a secret-like pattern." }
    return $Value
}

function Get-SafeId {
    param([object]$Value, [string]$Field)
    if ($Value -isnot [byte] -and $Value -isnot [int16] -and $Value -isnot [int32] -and $Value -isnot [int64]) { throw "Unsafe ${Field}: expected an integer ID." }
    if ([int64]$Value -lt 0) { throw "Unsafe ${Field}: ID cannot be negative." }
    return [int64]$Value
}

function Get-SafeIdArray {
    param([object]$Value, [string]$Field)
    if ($null -eq $Value) { return @() }
    if ($Value -is [string] -or $Value -isnot [System.Collections.IEnumerable]) { throw "Unsafe ${Field}: expected an array of integer IDs." }
    return @($Value | ForEach-Object { Get-SafeId $_ $Field })
}

function Get-SafeMenuRelationships {
    param([object]$Value)
    if ($null -eq $Value) { return @() }
    if ($Value -is [string] -or $Value -isnot [System.Collections.IEnumerable]) { throw 'Unsafe menuRelationships: expected IDs or fixed relationship objects.' }
    return @($Value | ForEach-Object {
        if ($_ -is [byte] -or $_ -is [int16] -or $_ -is [int32] -or $_ -is [int64]) { return Get-SafeId $_ 'menuRelationships' }
        Assert-AllowedProperties $_ @('menuId', 'objectId', 'parentId') 'menuRelationships item'
        [ordered]@{ menuId = Get-SafeId $_.menuId 'menuId'; objectId = Get-SafeId $_.objectId 'objectId'; parentId = Get-SafeId $_.parentId 'parentId' }
    })
}

function Get-SafeRecord {
    param([object]$Candidate)
    Assert-NoProhibitedData $Candidate 'record'
    Assert-AllowedProperties $Candidate $safeRecordFields 'record'
    $classification = Get-SafeString $Candidate.classification 'classification' 32 '[a-z_]+'
    if ($allowedClassifications -notcontains $classification) {
        throw "Controlled database metadata has invalid classification '$classification'."
    }
    return [ordered]@{
        sourceId = Get-SafeId $Candidate.sourceId 'sourceId'
        contentType = Get-SafeString $Candidate.contentType 'contentType' 80 '[a-z0-9_-]+'
        slug = Get-SafeString $Candidate.slug 'slug' 200 '[a-z0-9_\-\p{L}]+'
        title = Get-SafeString $Candidate.title 'title' 300 '.+'
        publicationStatus = Get-SafeString $Candidate.publicationStatus 'publicationStatus' 50 '[a-z0-9_-]+'
        parentId = Get-SafeId $Candidate.parentId 'parentId'
        relationshipIds = Get-SafeIdArray $Candidate.relationshipIds 'relationshipIds'
        attachmentIds = Get-SafeIdArray $Candidate.attachmentIds 'attachmentIds'
        menuRelationships = Get-SafeMenuRelationships $Candidate.menuRelationships
        sourcePointer = Get-SafeString $Candidate.sourcePointer 'sourcePointer' 250 '[A-Za-z0-9_:/\.\-]+'
        classification = $classification
        confidence = Get-SafeString $Candidate.confidence 'confidence' 80 '[A-Za-z0-9_-]+'
        reviewState = Get-SafeString $Candidate.reviewState 'reviewState' 80 '[a-z_]+'
    }
}

if (-not (Test-Path -LiteralPath $donorRoot -PathType Container)) { throw "Legacy donor root is missing: $donorRoot" }
if (-not (Test-Path -LiteralPath $manifestRoot -PathType Container)) { throw "Manifest root is missing: $manifestRoot" }
$summaryPath = Join-Path $manifestRoot 'summary.json'
if (-not (Test-Path -LiteralPath $summaryPath -PathType Leaf)) { throw 'Task 00.2 summary.json is required before database inventory.' }
$summary = Get-Content -LiteralPath $summaryPath -Raw | ConvertFrom-Json
$common = [ordered]@{
    schemaVersion = $schemaVersion
    sourceRoot = 'public_html'
    generatedAtUtc = [DateTime]::UtcNow.ToString('o')
    sourceRootFingerprint = $summary.sourceRootFingerprint
}

$database = [ordered]@{
    schemaVersion = $common.schemaVersion
    sourceRoot = $common.sourceRoot
    generatedAtUtc = $common.generatedAtUtc
    sourceRootFingerprint = $common.sourceRootFingerprint
    availability = 'unavailable'
    reason = 'no-approved-database-metadata-source-configured; legacy configuration was not read'
    entityTypes = @()
    entityCounts = [ordered]@{}
    pluginGeneratedSources = @()
    safeFieldAllowList = $safeRecordFields
    sourcePointer = $null
}
$content = [ordered]@{
    schemaVersion = $common.schemaVersion
    sourceRoot = $common.sourceRoot
    generatedAtUtc = $common.generatedAtUtc
    sourceRootFingerprint = $common.sourceRootFingerprint
    availability = $database.availability
    records = @()
    contactConflicts = @()
    attachmentCorrelation = [ordered]@{ correlationStatus = 'mapping_unavailable'; matched = $null; missingFromFileManifest = $null; reason = 'database-unavailable; no ID-to-file mapping ran' }
}

if (-not [string]::IsNullOrWhiteSpace($DatabaseMetadataPath)) {
    if ([string]::IsNullOrWhiteSpace($ApprovedMetadataRoot) -or -not (Test-Path -LiteralPath $ApprovedMetadataRoot -PathType Container)) {
        $database.availability = 'blocked'
        $database.reason = 'database-metadata-path-was-provided-without-an-approved-readonly-root'
        $content.availability = $database.availability
    }
    else {
        $approvedRoot = (Resolve-Path -LiteralPath $ApprovedMetadataRoot).Path.TrimEnd('\', '/')
        $item = Get-Item -LiteralPath $DatabaseMetadataPath -Force -ErrorAction SilentlyContinue
        $insideRoot = $null -ne $item -and $item.FullName.StartsWith($approvedRoot + [System.IO.Path]::DirectorySeparatorChar, [System.StringComparison]::OrdinalIgnoreCase)
        $isReadOnly = $insideRoot -and -not $item.PSIsContainer -and (($item.Attributes -band [System.IO.FileAttributes]::ReadOnly) -ne 0)
        if (-not $isReadOnly) {
            $database.availability = 'blocked'
            $database.reason = 'database-metadata-source-is-not-an-approved-readonly-file'
            $content.availability = $database.availability
        }
        else {
            $raw = Get-Content -LiteralPath $item.FullName -Raw | ConvertFrom-Json
            Assert-NoProhibitedData $raw 'controlled database metadata'
            Assert-AllowedProperties $raw @('records', 'pluginGeneratedSources', 'contactConflicts') 'controlled database metadata'
            if ($null -eq $raw -or $null -eq $raw.records -or $raw.records -is [string] -or $raw.records -isnot [System.Collections.IEnumerable]) { throw 'Controlled database metadata must contain a records array.' }
            $safeRecords = @($raw.records | ForEach-Object { Get-SafeRecord $_ })
            $fileManifest = Get-Content -LiteralPath (Join-Path $manifestRoot 'files.json') -Raw | ConvertFrom-Json
            $filePaths = @($fileManifest.files | ForEach-Object { $_.relativePath })
            $attachmentIds = @($safeRecords | ForEach-Object { @($_.attachmentIds) } | Where-Object { $null -ne $_ })
            $database.availability = 'available'
            $database.reason = 'approved-readonly-metadata-export; allow-listed fields only'
            $database.entityTypes = @($safeRecords | ForEach-Object { $_.contentType } | Where-Object { -not [string]::IsNullOrWhiteSpace($_) } | Sort-Object -Unique)
            $database.entityCounts = [ordered]@{}
            foreach ($type in $database.entityTypes) { $database.entityCounts[$type] = @($safeRecords | Where-Object { $_.contentType -eq $type }).Count }
            $database.pluginGeneratedSources = @($raw.pluginGeneratedSources | ForEach-Object { Get-SafeString $_ 'pluginGeneratedSources' 120 '[A-Za-z0-9_.\-]+' } | Sort-Object -Unique)
            $database.sourcePointer = 'approved-database-metadata:external-json'
            $content.availability = 'available'
            $content.records = $safeRecords
            $content.contactConflicts = @($raw.contactConflicts | ForEach-Object {
                Assert-NoProhibitedData $_ 'contact conflict'
                Assert-AllowedProperties $_ @('kind', 'value', 'sourcePointer', 'classification', 'confidence', 'reviewState') 'contact conflict'
                $kind = Get-SafeString $_.kind 'contact kind' 16 '[a-z]+'
                if (@('address', 'phone', 'email', 'hours') -notcontains $kind) { throw 'Contact conflict kind must be address, phone, email, or hours.' }
                if ((Get-SafeString $_.classification 'contact classification' 32 '[a-z_]+') -ne 'conflicting') { throw 'Contact variants must be classified conflicting.' }
                [ordered]@{
                    kind = $kind
                    value = Get-SafeString $_.value 'contact value' 300 '.+'
                    sourcePointer = Get-SafeString $_.sourcePointer 'contact sourcePointer' 250 '[A-Za-z0-9_:/\.\-]+'
                    classification = 'conflicting'
                    confidence = Get-SafeString $_.confidence 'contact confidence' 80 '[A-Za-z0-9_-]+'
                    reviewState = Get-SafeString $_.reviewState 'contact reviewState' 80 '[a-z_]+'
                }
            })
            $content.attachmentCorrelation = [ordered]@{ correlationStatus = 'mapping_unavailable'; matched = $null; missingFromFileManifest = $null; reason = 'attachment IDs are preserved; no explicit ID-to-file mapping was supplied or run' }
        }
    }
}

$updatedSummary = [ordered]@{}
foreach ($property in $summary.PSObject.Properties) { $updatedSummary[$property.Name] = $property.Value }
$updatedSummary.generatedAtUtc = $common.generatedAtUtc
$updatedSummary.scriptVersion = '1.1'
$updatedSummary.databaseAvailability = $database.availability
$updatedSummary.databaseReason = $database.reason
$updatedSummary.artifacts = @($summary.artifacts + @('database.json', 'content.json') | Sort-Object -Unique)

Write-Manifest $database (Join-Path $manifestRoot 'database.json')
Write-Manifest $content (Join-Path $manifestRoot 'content.json')
Write-Manifest $updatedSummary $summaryPath
Write-Output "PASS: database inventory complete; availability=$($database.availability); records=$(@($content.records).Count)"
