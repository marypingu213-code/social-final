// 驅趕年獸小勇士：V2「接收器」程式（用 USB 線插在電腦上）
// 貼到 MakeCode（https://makecode.microbit.org）的「JavaScript」分頁，再下載燒錄到 V2。
// 收到鼓棒的無線電訊號後，用 USB 傳給網頁，例如「P11」＝1號勇士敲鼓面、「P22」＝2號勇士敲鼓邊。
// V2 上的 A、B 鍵也可以直接當 1號勇士的咚、喀，方便測試。

const GROUP = 27 // 要和鼓棒（V1）一樣

radio.setGroup(GROUP)
serial.redirectToUSB()
serial.setBaudRate(BaudRate.BaudRate115200)
basic.showIcon(IconNames.Yes)

radio.onReceivedNumber(function (n) {
    serial.writeLine("P" + n)
    // LED 小回饋：左邊亮＝1號、右邊亮＝2號
    const x = Math.idiv(n, 10) == 2 ? 4 : 0
    led.toggle(x, 0)
})

input.onButtonPressed(Button.A, function () {
    serial.writeLine("P11")
})

input.onButtonPressed(Button.B, function () {
    serial.writeLine("P12")
})
