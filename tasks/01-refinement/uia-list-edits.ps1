Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
$procName = $args[0]
$procs = Get-Process $procName -ErrorAction SilentlyContinue
if (-not $procs) { Write-Output 'NO PROCESS'; exit 1 }
$root = [System.Windows.Automation.AutomationElement]::FromHandle($procs[0].MainWindowHandle)
$edits = $root.FindAll([System.Windows.Automation.TreeScope]::Descendants,
  (New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::Edit)))
Write-Output ("edits: " + $edits.Count)
$i = 0
foreach ($e in $edits) {
  Write-Output ("  [" + $i + "] name='" + $e.Current.Name + "'")
  $i++
}
