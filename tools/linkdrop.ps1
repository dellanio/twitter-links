param(
  [Parameter(Mandatory)][ValidateSet('list','get','create','edit','pause','resume','verify','stats')][string]$Action,
  [string]$Slug, [string]$Json = '{}', [string]$RequestId,
  [ValidateRange(1,100)][int]$Limit = 25, [string]$Cursor
)
$ErrorActionPreference = 'Stop'
$origin = 'https://linkdrop-dellanio.vercel.app'
$path = Join-Path $HOME '.grokbot\linkdrop.token'
foreach ($value in @($Slug, $Cursor)) {
  if ($value -and ($value.Length -gt 64 -or $value -cnotmatch '^[a-z0-9]+(-[a-z0-9]+)*$')) { throw 'Invalid slug' }
}
$url = "$origin/api/admin/campaigns"
$method = 'GET'
$headers = @{}
$argsHttp = @{MaximumRedirection=0; TimeoutSec=20; ErrorAction='Stop'}
if ($Action -eq 'list') {
  $url += "?limit=$Limit"
  if ($Cursor) { $url += "&cursor=$Cursor" }
} elseif ($Action -eq 'create') {
  $method = 'POST'
  if (!$RequestId) { throw 'Provide a UUID in -RequestId and reuse it on retry.' }
  $headers['Idempotency-Key'] = [guid]::Parse($RequestId).ToString()
  if ($Slug) { throw 'For create, put slug in JSON.' }
} else {
  if (!$Slug) { throw 'Missing -Slug' }
  $url += "/$Slug"
  if ($Action -in 'edit','pause','resume') { $method = 'PATCH' }
  if ($Action -eq 'pause') { $Json = '{"active":false}' }
  if ($Action -eq 'resume') { $Json = '{"active":true}' }
}
if ($method -ne 'GET') {
  $null = ConvertFrom-Json -InputObject $Json
  $argsHttp.Body = [Text.Encoding]::UTF8.GetBytes($Json)
  $argsHttp.ContentType = 'application/json'
}
if ($env:LINKDROP_BOT_TOKEN) {
  $headers.Authorization = 'Bearer ' + $env:LINKDROP_BOT_TOKEN
} elseif (Test-Path -LiteralPath $path) {
  $secure = ConvertTo-SecureString (Get-Content -Raw -LiteralPath $path).Trim()
  $headers.Authorization = 'Bearer ' + [Net.NetworkCredential]::new('', $secure).Password
} else { throw 'Linkdrop token not configured.' }
try {
  $result = Invoke-RestMethod -Uri $url -Method $method -Headers $headers @argsHttp
} catch {
  $response = $_.Exception.Response
  $code = [int]$response.StatusCode
  $raw = $_.ErrorDetails.Message
  $reason = 'Request failed'
  try {
    if (!$raw -and $response -and $response.PSObject.Methods['GetResponseStream']) {
      $reader = [IO.StreamReader]::new($response.GetResponseStream())
      try { $raw = $reader.ReadToEnd() } finally { $reader.Dispose() }
    }
    $detail = ($raw | ConvertFrom-Json).error
    if ($detail -is [string] -and $detail) { $reason = $detail }
  } catch { }
  throw "Linkdrop HTTP $code - $reason"
} finally { $headers.Clear() }
if ($Action -eq 'verify') {
  if ($result.publicUrl -cne "$origin/$Slug") { throw 'Unexpected public URL' }
  try {
    $page = Invoke-WebRequest -UseBasicParsing -Uri $result.publicUrl -UserAgent 'Linkdrop-Verify/1.0' -Headers @{'X-Linkdrop-Verify'='1'} @argsHttp
    if (!$result.active) { throw 'Paused campaign still accessible' }
    $match = [regex]::Match($page.Content, '<script id="campaign" type="application/json">([^<]+)</script>')
    if (!$match.Success) { throw 'Campaign missing' }
    $config = ConvertFrom-Json -InputObject $match.Groups[1].Value
    foreach ($field in 'destination','x','post','language','returnSeconds','nextSeconds') {
      if ($config.$field -cne $result.$field) { throw "Mismatch in $field" }
    }
  } catch {
    if ($result.active -or [int]$_.Exception.Response.StatusCode -ne 404) { throw }
  }
  $result | Add-Member -NotePropertyName verified -NotePropertyValue $true
}
if ($Action -eq 'stats') { $result = $result | Select-Object slug,active,stats }
$result | ConvertTo-Json -Depth 6
