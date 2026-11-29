Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
$procName = $args[0]
$procs = Get-Process $procName -ErrorAction SilentlyContinue
if (-not $procs) { Write-Output 'NO PROCESS'; exit 1 }
$root = [System.Windows.Automation.AutomationElement]::FromHandle($procs[0].MainWindowHandle)
$edits = $root.FindAll([System.Windows.Automation.TreeScope]::Descendants,
  (New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::Edit)))
$nameEl = $edits[0]
$pinEl = $edits[1]
$nameEl.SetFocus()
Start-Sleep -Milliseconds 300
$valuePattern = $nameEl.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern)
$valuePattern.SetValue($args[1])
Start-Sleep -Milliseconds 300
$pinEl.SetFocus()
Start-Sleep -Milliseconds 300
$pinPattern = $pinEl.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern)
$pinPattern.SetValue($args[2])
Start-Sleep -Milliseconds 300
# read back
$vp1 = $edits[0].GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern)
$vp2 = $edits[1].GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern)
Write-Output ("name='" + $vp1.Current.Value + "' pin='" + $vp2.Current.Value + "'")
# click Продолжить
$btn = $root.FindFirst([System.Windows.Automation.TreeScope]::Descendants,
  (New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::NameProperty, $args[3])))
if ($btn) {
  $inv = $btn.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern)
  $inv.Invoke()
  Write-Output ('CLICKED ' + $args[3])
} else { Write-Output 'BUTTON NOT FOUND' }
