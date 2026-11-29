Add-Type @'
using System;
using System.Text;
using System.Runtime.InteropServices;
public class WinClick {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc cb, IntPtr l);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] public static extern void mouse_event(uint flags, uint dx, uint dy, uint data, UIntPtr extra);
  [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  public struct RECT { public int Left, Top, Right, Bottom; }
}
'@
$procName = $args[0]
$rx = [double]$args[1]
$ry = [double]$args[2]
$procs = Get-Process $procName -ErrorAction SilentlyContinue
if (-not $procs) { Write-Output 'NO PROCESS'; exit 1 }
$pids = @{}
foreach ($p in $procs) { $pids[[uint32]$p.Id] = $true }
$best = $null
$cb = {
  param($h, $l)
  $procId = 0
  [void][WinClick]::GetWindowThreadProcessId($h, [ref]$procId)
  if (-not $pids.ContainsKey([uint32]$procId)) { return $true }
  if (-not [WinClick]::IsWindowVisible($h)) { return $true }
  $r = New-Object WinClick+RECT
  [void][WinClick]::GetWindowRect($h, [ref]$r)
  $w = $r.Right - $r.Left; $hh = $r.Bottom - $r.Top
  if ($w -gt 200 -and $hh -gt 200) {
    $sb = New-Object System.Text.StringBuilder 512
    [void][WinClick]::GetWindowText($h, $sb, 512)
    if (-not $best -or ($w * $hh) -gt $best.Area) {
      $script:best = [pscustomobject]@{ Hwnd = $h; W = $w; H = $hh; Area = $w * $hh; Left = $r.Left; Top = $r.Top; Title = $sb.ToString() }
    }
  }
  return $true
}
[void][WinClick]::EnumWindows($cb, [IntPtr]::Zero)
if (-not $best) { Write-Output 'NO WINDOW'; exit 1 }
Write-Output ("window " + $best.W + "x" + $best.H + " @" + $best.Left + "," + $best.Top + " " + $best.Title)
[void][WinClick]::SetForegroundWindow($best.Hwnd)
Start-Sleep -Milliseconds 600
$x = $best.Left + [int]($best.W * $rx)
$y = $best.Top + [int]($best.H * $ry)
Write-Output ("click at " + $x + "," + $y)
[WinClick]::SetCursorPos($x, $y) | Out-Null
Start-Sleep -Milliseconds 200
[WinClick]::mouse_event(0x0002, 0, 0, 0, [UIntPtr]::Zero)
Start-Sleep -Milliseconds 120
[WinClick]::mouse_event(0x0004, 0, 0, 0, [UIntPtr]::Zero)
Write-Output 'CLICKED'
