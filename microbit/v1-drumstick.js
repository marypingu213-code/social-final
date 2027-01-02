// 驅趕年獸小勇士：V1「鼓棒」程式（micro:bit V1 或 V2 都可以用）
// 貼到 MakeCode（https://makecode.microbit.org）的「JavaScript」分頁，再下載燒錄到 V1。
//
// 大按鈕接法（鱷魚夾）：
//   紅色大按鈕（咚／鼓面）：一端接 P0，另一端接 GND
//   藍色大按鈕（喀／鼓邊）：一端接 P1，另一端接 GND（簡單版可以不接）
// micro:bit 上的 A 鍵＝咚、B 鍵＝喀，也可以用來測試。
//
// 幾號勇士：開機預設 1 號。第二支鼓棒開機後「同時按 A+B」切換成 2 號
// （LED 會顯示 1 或 2）。也可以直接把下面的 player 改成 2 再燒錄。

let player = 1
const GROUP = 27 // 無線電群組：V1、V2 要一樣；隔壁班干擾時兩邊一起改成別的數字

radio.setGroup(GROUP)
radio.setTransmitPower(7)
pins.setPull(DigitalPin.P0, PinPullMode.PullUp)
pins.setPull(DigitalPin.P1, PinPullMode.PullUp)

const imgP1 = images.createImage(`
    . . # . .
    . # # . .
    . . # . .
    . . # . .
    . # # # .
    `)
const imgP2 = images.createImage(`
    . # # . .
    . . . # .
    . . # . .
    . # . . .
    . # # # .
    `)
const imgDon = images.createImage(`
    . # # # .
    # # # # #
    # # # # #
    # # # # #
    . # # # .
    `)
const imgKa = images.createImage(`
    # # # # #
    # . . . #
    # . . . #
    # . . . #
    # # # # #
    `)

let lastP0 = 1
let lastP1 = 1
let lastA = false
let lastB = false
let t0 = 0
let t1 = 0
let clearAt = 0

function showPlayer() {
    if (player == 1) imgP1.plotImage(0)
    else imgP2.plotImage(0)
}

// kind：1＝咚（鼓面），2＝喀（鼓邊）
function hit(kind: number) {
    radio.sendNumber(player * 10 + kind)
    if (kind == 1) imgDon.plotImage(0)
    else imgKa.plotImage(0)
    clearAt = input.runningTime() + 150
}

input.onButtonPressed(Button.AB, function () {
    player = player == 1 ? 2 : 1
    showPlayer()
})

control.inBackground(function () {
    while (true) {
        const now = input.runningTime()
        const p0 = pins.digitalReadPin(DigitalPin.P0)
        const p1 = pins.digitalReadPin(DigitalPin.P1)
        const a = input.buttonIsPressed(Button.A)
        const b = input.buttonIsPressed(Button.B)
        if (((p0 == 0 && lastP0 == 1) || (a && !lastA && !b)) && now - t0 > 60) {
            t0 = now
            hit(1)
        }
        if (((p1 == 0 && lastP1 == 1) || (b && !lastB && !a)) && now - t1 > 60) {
            t1 = now
            hit(2)
        }
        lastP0 = p0
        lastP1 = p1
        lastA = a
        lastB = b
        if (clearAt > 0 && now > clearAt) {
            clearAt = 0
            showPlayer()
        }
        basic.pause(2)
    }
})

showPlayer()
