Add-Type -AssemblyName System.Drawing
Add-Type @'
using System;
using System.Text;
using System.Runtime.InteropServices;
public class WinCap3 {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc cb, IntPtr l);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr dc, uint flags);
  [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  public struct RECT { public int Left, Top, Right, Bottom; }
}
'@
$out = $args[0]
$procName = $args[1]
if (-not $procName) { $procName = 'orion-desktop' }
$procs = Get-Process $procName -ErrorAction SilentlyContinue
if (-not $procs) { Write-Output 'NO PROCESS'; exit 1 }
$pids = @{}
foreach ($p in $procs) { $pids[[uint32]$p.Id] = $true }
Write-Output ("pids: " + ($pids.Keys -join ','))
$best = $null
$cb = {
  param($h, $l)
  $procId = 0
  [void][WinCap3]::GetWindowThreadProcessId($h, [ref]$procId)
  if (-not $pids.ContainsKey([uint32]$procId)) { return $true }
  if (-not [WinCap3]::IsWindowVisible($h)) { return $true }
  $r = New-Object WinCap3+RECT
  [void][WinCap3]::GetWindowRect($h, [ref]$r)
  $w = $r.Right - $r.Left; $hh = $r.Bottom - $r.Top
  if ($w -gt 200 -and $hh -gt 200) {
    $sb = New-Object System.Text.StringBuilder 512
    [void][WinCap3]::GetWindowText($h, $sb, 512)
    if (-not $best -or ($w * $hh) -gt $best.Area) {
      $script:best = [pscustomobject]@{ Hwnd = $h; W = $w; H = $hh; Area = $w * $hh; Title = $sb.ToString() }
    }
  }
  return $true
}
[void][WinCap3]::EnumWindows($cb, [IntPtr]::Zero)
if (-not $best) { Write-Output 'NO VISIBLE WINDOWS'; exit 1 }
Write-Output ("window: " + $best.W + "x" + $best.H + " " + $best.Title)
[void][WinCap3]::SetForegroundWindow($best.Hwnd)
Start-Sleep -Milliseconds 1200
$bmp = New-Object System.Drawing.Bitmap $best.W, $best.H
$g = [System.Drawing.Graphics]::FromImage($bmp)
$hdc = $g.GetHdc()
[void][WinCap3]::PrintWindow($best.Hwnd, $hdc, 2)
$g.ReleaseHdc($hdc); $g.Dispose()
$bmp.Save($out)
Write-Output ('SAVED ' + $out)
