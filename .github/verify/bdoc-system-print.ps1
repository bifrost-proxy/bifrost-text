param(
    [ValidateSet('Probe','Production')][string]$Stage='Probe',
    [string]$Package,
    [string]$Evidence
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes, System.Windows.Forms, System.Drawing
Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class BdocMouse {
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int x,int y);
  [DllImport("user32.dll")] public static extern void mouse_event(uint flags,uint x,uint y,uint data,IntPtr extra);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hwnd);
}
'@
$Root=[Windows.Automation.AutomationElement]::RootElement
$All=[Windows.Automation.Condition]::TrueCondition
function Top { foreach ($el in $Root.FindAll([Windows.Automation.TreeScope]::Children,$All)) { $el } }
function Desc($el) { foreach ($child in $el.FindAll([Windows.Automation.TreeScope]::Descendants,$All)) { $child } }
function Await($why,[scriptblock]$check,[int]$seconds=18) {
    $clock=[Diagnostics.Stopwatch]::StartNew()
    do {
        try {
            $result=& $check
            if ($null -ne $result -and ($result -isnot [bool] -or $result)) { return $result }
        } catch [Windows.Automation.ElementNotAvailableException] {} catch [Runtime.InteropServices.COMException] {}
        Start-Sleep -Milliseconds 120
    } while ($clock.Elapsed.TotalSeconds -lt $seconds)
    throw "Expected UI not observed: $why"
}
function SameRole($el,$role) { $el.Current.ControlType -eq $role }
function Pattern($el,$p) {
    $instance=$null
    if ($el.TryGetCurrentPattern($p,[ref]$instance)) { return $instance }
}
function Hit($el) {
    if (!$el.Current.IsEnabled) { throw 'Selected native control is disabled' }
    $invoke=Pattern $el ([Windows.Automation.InvokePattern]::Pattern)
    if ($invoke) { $invoke.Invoke(); return }
    $r=$el.Current.BoundingRectangle
    $screen=[System.Windows.Forms.SystemInformation]::VirtualScreen
    if ($r.IsEmpty -or $r.Width -lt 2 -or $r.Height -lt 2 -or
        !$screen.Contains([int]($r.X+$r.Width/2),[int]($r.Y+$r.Height/2))) {
        throw 'The requested UIA control has no visible click target'
    }
    [void][BdocMouse]::SetCursorPos([int]($r.X+$r.Width/2),[int]($r.Y+$r.Height/2))
    [BdocMouse]::mouse_event(2,0,0,0,[IntPtr]::Zero)
    [BdocMouse]::mouse_event(4,0,0,0,[IntPtr]::Zero)
}
function ActionButton($window,[string]$title) {
    Desc $window | Where-Object {
        (SameRole $_ ([Windows.Automation.ControlType]::Button)) -and
        $_.Current.Name -match $title -and !$_.Current.IsOffscreen
    } | Select-Object -First 1
}
function KeepCapture($el,[string]$file) {
    $r=$el.Current.BoundingRectangle
    if ($r.IsEmpty -or $r.Width -le 0 -or $r.Height -le 0 -or $r.Width -gt 1600 -or $r.Height -gt 1300) {
        throw 'System dialog rectangle invalid for a cropped capture'
    }
    $src=[Drawing.Bitmap]::new([int]$r.Width,[int]$r.Height)
    $capture=[Drawing.Graphics]::FromImage($src)
    try {
        $capture.CopyFromScreen([int]$r.X,[int]$r.Y,0,0,$src.Size)
        $factor=[Math]::Min(1,[Math]::Min(760.0/$src.Width,540.0/$src.Height))
        $small=[Drawing.Bitmap]::new([int]($src.Width*$factor),[int]($src.Height*$factor))
        $draw=[Drawing.Graphics]::FromImage($small)
        try {
            $draw.DrawImage($src,0,0,$small.Width,$small.Height)
            $small.Save($file,[Drawing.Imaging.ImageFormat]::Png)
        } finally { $draw.Dispose(); $small.Dispose() }
    } finally { $capture.Dispose(); $src.Dispose() }
}
function Probe {
    if (![Environment]::UserInteractive -or [Diagnostics.Process]::GetCurrentProcess().SessionId -eq 0) {
        throw 'The runner has no interactive graphical session'
    }
    $native='Add-Type -AssemblyName System.Windows.Forms; [void][System.Windows.Forms.MessageBox]::Show("Synthetic UIA fixture only","Bdoc isolated UIA probe")'
    $enc=[Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($native))
    $fixture=Start-Process "$PSHOME\powershell.exe" -ArgumentList '-NoProfile','-STA','-EncodedCommand',$enc -PassThru
    try {
        $dialog=Await 'benign native probe dialog in this graphical session' {
            Top | Where-Object { $_.Current.ProcessId -eq $fixture.Id -and $_.Current.Name -eq 'Bdoc isolated UIA probe' } | Select-Object -First 1
        } 8
        $button=Await 'a usable benign dialog OK button' { ActionButton $dialog '^OK$|^确定$' } 4
        Hit $button
        if (!$fixture.WaitForExit(5000) -or $fixture.ExitCode -ne 0) { throw 'UIA could not dismiss the benign dialog' }
        Write-Output "UIA_BENIGN_OK session=$([Diagnostics.Process]::GetCurrentProcess().SessionId)"
    } finally {
        if (!$fixture.HasExited) { $fixture.Kill() }
    }
}
if ($Stage -eq 'Probe') {
    try { Probe }
    catch {
        Write-Output "UIA_BLOCKED: $($_.Exception.Message)"
        exit 77
    }
    exit 0
}

function OwnWindow($app,$name) {
    Top | Where-Object {
        $_.Current.ProcessId -eq $app.Id -and $_.Current.Name -match $name -and !$_.Current.IsOffscreen
    } | Select-Object -First 1
}
function FileMenu($app,$main,[string]$name) {
    [void][BdocMouse]::SetForegroundWindow([IntPtr]$main.Current.NativeWindowHandle)
    $file=Await 'Bdoc native File menu' {
        Desc $main | Where-Object {
            (SameRole $_ ([Windows.Automation.ControlType]::MenuItem)) -and
            $_.Current.Name.Replace('&','') -match '^(File|文件)(\s*\(F\))?$' -and !$_.Current.IsOffscreen
        } | Select-Object -First 1
    }
    $expand=Pattern $file ([Windows.Automation.ExpandCollapsePattern]::Pattern)
    if ($expand) { $expand.Expand() } else { Hit $file }
    $item=Await 'visible item in the native File menu' {
        $pools=@($main) + @(Top | Where-Object { $_.Current.ProcessId -eq $app.Id -and $_.Current.ClassName -eq '#32768' })
        foreach ($pool in $pools) {
            $item=Desc $pool | Where-Object {
                (SameRole $_ ([Windows.Automation.ControlType]::MenuItem)) -and
                $_.Current.Name.Replace('&','') -match $name -and !$_.Current.IsOffscreen
            } | Select-Object -First 1
            if ($item) { return $item }
        }
    }
    Hit $item
}
function OpenDoc($app,$main,[string]$doc) {
    FileMenu $app $main '^(Open|打开)(\.{3}|…)?(\t.*)?$'
    $dialog=Await 'native Open picker' {
        OwnWindow $app '^(Open|打开)$'
    }
    $input=Await 'native picker filename field' {
        Desc $dialog | Where-Object {
            (SameRole $_ ([Windows.Automation.ControlType]::Edit)) -and
            ($_.Current.AutomationId -eq '1148' -or $_.Current.Name -match '^(File name|文件名)\s*:?$')
        } | Select-Object -First 1
    }
    $value=Pattern $input ([Windows.Automation.ValuePattern]::Pattern)
    if (!$value -or $value.Current.IsReadOnly) { throw 'File-picker field was not editable' }
    $value.SetValue($doc)
    Hit (Await 'Open picker confirmation' { ActionButton $dialog '^(Open|打开)(\s*\(O\))?$' })
    $basename=[IO.Path]::GetFileName($doc)
    return Await "verified current Bdoc document $basename" {
        OwnWindow $app ([Regex]::Escape($basename))
    }
}
function PrintAndCancel($app,$main,[string]$marker,[int]$number) {
    $existing=@(Top | ForEach-Object { $_.Current.NativeWindowHandle })
    FileMenu $app $main '^(Print|打印)(\.{3}|…)?(\t.*)?$'
    $preview=Await 'standalone WebView2 print preview' { OwnWindow $app 'Bdoc.*(打印预览|Print Preview)' }
    $dialog=Await 'actual system Print dialog, not the app preview' {
        $candidates=@(Top) + @(Desc $preview | Where-Object { SameRole $_ ([Windows.Automation.ControlType]::Window) })
        foreach ($candidate in $candidates) {
            $identity=$candidate.Current
            if ($identity.Name -match '^(Print|打印)$' -and !$identity.IsOffscreen -and
                $identity.NativeWindowHandle -ne $preview.Current.NativeWindowHandle -and
                ($identity.NativeWindowHandle -eq 0 -or $identity.NativeWindowHandle -notin $existing) -and
                (ActionButton $candidate '^(Cancel|取消)$')) {
                return $candidate
            }
        }
    } 22
    $class=$dialog.Current.ClassName
    $dialogType=$dialog.Current.ControlType.ProgrammaticName
    Write-Output "SYSTEM_PRINT_UI_OBSERVED fixture=$number class=$class role=$dialogType pid=$($dialog.Current.ProcessId)"
    KeepCapture $dialog (Join-Path $Evidence "system-print-$number.png")
    Hit (Await 'Cancel only; no print action' { ActionButton $dialog '^(Cancel|取消)$' })
    Await 'system Print closed after Cancel' {
        try { $dialog.Current.IsOffscreen } catch [Windows.Automation.ElementNotAvailableException] { $true }
    } | Out-Null
    Await 'standalone preview contains the actual selected synthetic document' {
        Desc $preview | Where-Object { $_.Current.Name -match [Regex]::Escape($marker) } | Select-Object -First 1
    } 16 | Out-Null
    $close=Pattern $preview ([Windows.Automation.WindowPattern]::Pattern)
    if (!$close) { throw 'Standalone print preview missing native Close pattern' }
    $close.Close()
    Await 'standalone print preview closed' {
        !$app.HasExited -and !(OwnWindow $app 'Bdoc.*(打印预览|Print Preview)')
    } | Out-Null
    Write-Output "WINDOWS_PRINT_CANCEL_OK fixture=$number marker=$marker"
}

$work=Join-Path $env:RUNNER_TEMP ('bdoc-print-'+[Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work,$Evidence | Out-Null
try {
    $first=Join-Path $work 'fixture-a.md'; $second=Join-Path $work 'fixture-b.md'
    [IO.File]::WriteAllText($first,"# UIA-A-APPLE-SYNTHETIC`n`nFirst test document.`n")
    [IO.File]::WriteAllText($second,"# UIA-B-BANANA-SYNTHETIC`n`nSecond test document.`n")
    $before=@((Get-FileHash $first).Hash,(Get-FileHash $second).Hash)
    $psi=[Diagnostics.ProcessStartInfo]::new()
    $psi.FileName=(Resolve-Path $Package).Path
    $psi.WorkingDirectory=$work
    $psi.UseShellExecute=$false
    $psi.EnvironmentVariables['LOCALAPPDATA']=(Join-Path $work 'synthetic-localappdata')
    $app=[Diagnostics.Process]::Start($psi)
    try {
        $main=Await 'the production, visible Windows Bdoc editor' { OwnWindow $app '^Bdoc$|Bdoc' }
        $main=OpenDoc $app $main $first
        PrintAndCancel $app $main 'UIA-A-APPLE-SYNTHETIC' 1
        $main=OpenDoc $app $main $second
        PrintAndCancel $app $main 'UIA-B-BANANA-SYNTHETIC' 2
        $after=@((Get-FileHash $first).Hash,(Get-FileHash $second).Hash)
        if ($before[0] -ne $after[0] -or $before[1] -ne $after[1]) { throw 'Printing changed a fixture source file' }
        Write-Output 'WINDOWS_SYSTEM_PRINT_ACCEPTED both source files unchanged; only Cancel invoked'
    } finally {
        if (!$app.HasExited) { [void]$app.CloseMainWindow(); if (!$app.WaitForExit(5000)) { $app.Kill() } }
    }
} finally {
    Remove-Item -LiteralPath $work -Recurse -Force -ErrorAction SilentlyContinue
}
