Add-Type @'
using System;
using System.Text;
using System.Collections.Generic;
using System.Runtime.InteropServices;
public class WinTree {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc cb, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumChildWindows(IntPtr parent, EnumProc cb, IntPtr l);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint msg, IntPtr w, IntPtr l);
  [DllImport("user32.dll")] public static extern bool ScreenToClient(IntPtr h, ref POINT p);
  [DllImport("user32.dll")] public static extern IntPtr GetAncestor(IntPtr h, uint ga);
  public struct RECT { public int Left, Top, Right, Bottom; }
  public struct POINT { public int X, Y; }
}
'@
$procName = $args[0]
$rx = [double]$args[1]
$ry = [double]$args[2]
$procs = Get-Process $procName -ErrorAction SilentlyContinue
if (-not $procs) { Write-Output 'NO PROCESS'; exit 1 }
$pids = @{}
foreach ($p in $procs) { $pids[[uint32]$p.Id] = $true }
$main = $null
$cb0 = {
  param($h, $l)
  $procId = 0
  [void][WinTree]::GetWindowThreadProcessId($h, [ref]$procId)
  if (-not $pids.ContainsKey([uint32]$procId)) { return $true }
  if (-not [WinTree]::IsWindowVisible($h)) { return $true }
  $r = New-Object WinTree+RECT
  [void][WinTree]::GetWindowRect($h, [ref]$r)
  $w = $r.Right - $r.Left; $hh = $r.Bottom - $r.Top
  if ($w -gt 200 -and $hh -gt 200 -and -not $main) {
    $script:main = [pscustomobject]@{ Hwnd = $h; W = $w; H = $hh }
  }
  return $true
}
[void][WinTree]::EnumWindows($cb0, [IntPtr]::Zero)
if (-not $main) { Write-Output 'NO MAIN WINDOW'; exit 1 }
$cx = $main.Left + [int]($main.W * $rx)
$cy = $main.Top + [int]($main.H * $ry)
Write-Output ("main " + $main.Hwnd + " click screen " + $cx + "," + $cy)
# find deepest visible child containing the point
$target = $main.Hwnd
$children = New-Object System.Collections.Generic.List[IntPtr]
$cb1 = {
  param($h, $l)
  if ([WinTree]::IsWindowVisible($h)) {
    $r = New-Object WinTree+RECT
    [void][WinTree]::GetWindowRect($h, [ref]$r)
    if ($cx -ge $r.Left -and $cx -lt $r.Right -and $cy -ge $r.Top -and $cy -lt $r.Bottom) {
      $sb = New-Object System.Text.StringBuilder 256
      [void][WinTree]::GetClassName($h, $sb, 256)
      $children.Add($h)
      Write-Output ("child " + $h + " " + ($r.Right-$r.Left) + "x" + ($r.Bottom-$r.Top) + " cls=" + $sb.ToString())
    }
  }
  return $true
}
[void][WinTree]::EnumChildWindows($main.Hwnd, $cb1, [IntPtr]::Zero)
if ($children.Count -gt 0) { $target = $children[$children.Count - 1] }
Write-Output ("target " + $target)
$pt = New-Object WinTree+POINT
$pt.X = $cx; $pt.Y = $cy
[void][WinTree]::ScreenToClient($target, [ref]$pt)
$lParam = [IntPtr](($pt.Y -shl 16) -bor ($pt.X -band 0xffff))
[void][WinTree]::PostMessage($target, 0x0201, [IntPtr]::1, $lParam)
Start-Sleep -Milliseconds 150
[void][WinTree]::PostMessage($target, 0x0202, [IntPtr]::0, $lParam)
Write-Output ('CLICK POSTED to client ' + $pt.X + ',' + $pt.Y)
