param(
  [string]$Ffmpeg = $env:FFMPEG_PATH,
  [string]$Only = ''
)

# 生成视频指导的语音讲解（每个动作一个 MP3）。
# 准备：
#   node tools/export-exercises.mjs        # 输出 .tmp-video/exercises.json
#   set FFMPEG_PATH=...\ffmpeg.exe         # 或放在 .tmp-video/ffmpeg/package/ffmpeg.exe
# 运行：
#   pwsh tools/generate-exercise-narration.ps1
#   pwsh tools/generate-exercise-narration.ps1 -Only cat_cow,plank
#
# 说明：这里使用本机 Windows 中文语音（Microsoft Huihui Desktop）做本地语音合成，
# 再压成 32 kbps 单声道 MP3，随应用一起离线缓存。生成的临时 WAV 在 .tmp-video 中，
# 不会提交或打包。

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$tmp = Join-Path $root '.tmp-video'
$inputJson = Join-Path $tmp 'exercises.json'
$audioDir = Join-Path $root 'assets\audio'
$wavDir = Join-Path $tmp 'narration-wav'

if (-not (Test-Path -LiteralPath $inputJson)) {
  throw "找不到 $inputJson。请先运行 node tools/export-exercises.mjs"
}
if (-not $Ffmpeg) {
  $candidate = Join-Path $tmp 'ffmpeg\package\ffmpeg.exe'
  if (Test-Path -LiteralPath $candidate) { $Ffmpeg = $candidate }
}
if (-not $Ffmpeg -or -not (Test-Path -LiteralPath $Ffmpeg)) {
  throw '找不到 FFmpeg。请设置 FFMPEG_PATH 或放到 .tmp-video\ffmpeg\package\ffmpeg.exe'
}

New-Item -ItemType Directory -Force -Path $audioDir, $wavDir | Out-Null
$data = Get-Content -LiteralPath $inputJson -Raw -Encoding UTF8 | ConvertFrom-Json
$onlySet = @{}
foreach ($item in ($Only -split ',')) {
  if ($item.Trim()) { $onlySet[$item.Trim()] = $true }
}

$voice = New-Object -ComObject SAPI.SpVoice
$voices = $voice.GetVoices()
$chosen = $null
for ($i = 0; $i -lt $voices.Count; $i++) {
  $candidateVoice = $voices.Item($i)
  if ($candidateVoice.GetDescription() -match 'Chinese|中文|Huihui|Yaoyao|Kangkang') {
    $chosen = $candidateVoice
    break
  }
}
if (-not $chosen) { throw '没有找到中文 SAPI 语音（例如 Microsoft Huihui Desktop）' }
$voice.Voice = $chosen
$voice.Rate = 1
$voice.Volume = 100
Write-Host "使用语音：$($chosen.GetDescription())"

$ids = @($data.PSObject.Properties.Name) | Sort-Object
if ($onlySet.Count -gt 0) { $ids = @($ids | Where-Object { $onlySet.ContainsKey($_) }) }
$done = 0
$total = 0L
foreach ($id in $ids) {
  $ex = $data.PSObject.Properties[$id].Value
  if (-not $ex -or -not $ex.steps -or $ex.steps.Count -lt 1) { continue }
  $done += 1
  $steps = @($ex.steps)
  $text = "$($ex.name)。动作步骤：一，$($steps[0]) 二，$($steps[1]) 三，$($steps[2]) 发力提示：$($ex.cue) 呼吸：发力时呼气，还原时吸气。如有不适，请立即停止。"
  $wav = Join-Path $wavDir ($id + '.wav')
  $mp3 = Join-Path $audioDir ($id + '.mp3')
  $stream = New-Object -ComObject SAPI.SpFileStream
  try {
    $stream.Open($wav, 3, $false)
    $voice.AudioOutputStream = $stream
    $voice.Speak($text)
  } finally {
    $stream.Close()
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($stream) | Out-Null
  }
  & $Ffmpeg -y -hide_banner -loglevel error -i $wav -codec:a libmp3lame -b:a 32k -ac 1 -ar 22050 $mp3
  if ($LASTEXITCODE -ne 0) { throw "FFmpeg 编码失败：$id" }
  $size = (Get-Item -LiteralPath $mp3).Length
  $total += $size
  Write-Host ("[{0:00}/{1}] {2,-24} {3,7:N1} KB" -f $done, $ids.Count, $id, ($size / 1KB))
}
Write-Host ("完成：{0} 个语音文件，{1:N2} MB" -f $done, ($total / 1MB))
