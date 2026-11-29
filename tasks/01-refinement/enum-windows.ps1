Add-Type @'
using System;
using System.Text;
using System.Runtime.InteropServices;
public class WinEnum2 {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc cb, IntPtr l);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern IntPtr GetParent(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr h);
  public struct RECT { public int Left, Top, Right, Bottom; }
}
'@
$targetPid = [uint32]$args[0]
$lines = New-Object System.Collections.Generic.List[string]
$cb = {
  param($h, $l)
  $procId = 0
  [void][WinEnum2]::GetWindowThreadProcessId($h, [ref]$procId)
  if ($procId -ne $targetPid) { return $true }
  $sb = New-Object System.Text.StringBuilder 512
  [void][WinEnum2]::GetWindowText($h, $sb, 512)
  $r = New-Object WinEnum2+RECT
  [void][WinEnum2]::GetWindowRect($h, [ref]$r)
  $w = $r.Right - $r.Left; $hh = $r.Bottom - $r.Top
  $vis = [WinEnum2]::IsWindowVisible($h)
  $lines.Add(("HWND=" + $h + " vis=" + $vis + " " + $w + "x" + $hh + " title=" + $sb.ToString()))
  return $true
}
[void][WinEnum2]::EnumWindows($cb, [IntPtr]::Zero)
$lines | ForEach-Object { Write-Output $_ }
if ($lines.Count -eq 0) { Write-Output 'NO WINDOWS FOR PID' }
