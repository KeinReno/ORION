Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
$procName = $args[0]
$buttonName = $args[1]
$procs = Get-Process $procName -ErrorAction SilentlyContinue
if (-not $procs) { Write-Output 'NO PROCESS'; exit 1 }
$root = [System.Windows.Automation.AutomationElement]::FromHandle($procs[0].MainWindowHandle)
$cond = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::NameProperty, $buttonName)
$btns = $root.FindAll([System.Windows.Automation.TreeScope]::Descendants, $cond)
Write-Output ("found " + $btns.Count + " elements named " + $buttonName)
foreach ($b in $btns) {
  $p = $b.GetCurrentPropertyValue([System.Windows.Automation.AutomationElement]::ControlTypeProperty)
  Write-Output ("  " + $b.Current.Name + " [" + $p.ProgrammaticName + "]")
  $inv = $b.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern)
  if ($inv) {
    $inv.Invoke()
    Write-Output '  INVOKED'
  }
}
