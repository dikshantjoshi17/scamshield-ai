param([string]$Path)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
Add-Type -AssemblyName System.Windows.Forms
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null=[Windows.Storage.Streams.IRandomAccessStreamWithContentType,Windows.Storage.Streams,ContentType=WindowsRuntime]
$null=[Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime]
$null=[Windows.Graphics.Imaging.SoftwareBitmap,Windows.Graphics.Imaging,ContentType=WindowsRuntime]
$null=[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
$null=[Windows.Media.Ocr.OcrResult,Windows.Foundation,ContentType=WindowsRuntime]
$method=[System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
 $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation' + [char]96 + '1'
} | Select-Object -First 1
function Wait-RecognitionTask($Op,$Type){
 $task=$method.MakeGenericMethod($Type).Invoke($null,@($Op))
 $task.GetAwaiter().GetResult()
}
$interactive=!$Path
if($interactive){
 $picker=New-Object Windows.Forms.OpenFileDialog
 $picker.Filter='Screenshot|*.png;*.jpg;*.jpeg;*.bmp'
 if($picker.ShowDialog() -ne 'OK'){return}
 $Path=$picker.FileName
}
$engine=[Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
if(!$engine){throw 'Install a Windows OCR language pack first.'}
$local=[IO.File]::OpenRead((Resolve-Path -LiteralPath $Path).Path)
$stream=[System.IO.WindowsRuntimeStreamExtensions]::AsRandomAccessStream($local)
try{
 $decoder=Wait-RecognitionTask ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
 if([Math]::Max([int]$decoder.PixelWidth,[int]$decoder.PixelHeight) -gt [Windows.Media.Ocr.OcrEngine]::MaxImageDimension){throw 'Crop this screenshot and retry.'}
 $bitmap=Wait-RecognitionTask ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
 $result=Wait-RecognitionTask ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
 if(!$result.Text){throw 'No text found. Try a clearer screenshot.'}
 if(!$interactive){return $result.Text}
 $window=New-Object Windows.Forms.Form
 $window.Text='ScamShield AI - Review, remove personal details and copy to the checker'
 $window.Width=660
 $window.Height=340
 $box=New-Object Windows.Forms.TextBox
 $box.Multiline=$true
 $box.ScrollBars='Vertical'
 $box.Dock='Fill'
 $box.Text=$result.Text
 $window.Controls.Add($box)
 [void]$window.ShowDialog()
} finally {
 if($bitmap){$bitmap.Dispose()}
 $stream.Dispose();$local.Dispose()
}
