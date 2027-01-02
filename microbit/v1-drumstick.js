// 驅趕年獸小勇士：V1「鼓棒」程式（一塊板子＝一顆大按鈕）
// 貼到 MakeCode（https://makecode.microbit.org）的「JavaScript」分頁，再下載燒錄到 V1。
// 每一塊 V1 都燒同一個程式。
//
// 接線：大按鈕一端接 P0，另一端接 GND（只要兩條線）。
// micro:bit 上的 A 鍵也算按一下，可以用來測試。
//
// 這塊板子是誰的哪一顆鼓：按 B 鍵切換，順序是
//   1號咚 → 1號喀 → 2號咚 → 2號喀 → 回到 1號咚
// LED 會輪流顯示「號碼」和「鼓的圖案」：實心圓＝咚（紅色鼓面）、方框＝喀（藍色鼓邊）。
// 關機後會回到下面 role 設定的值。不想每次開機都按 B，可以把 role 改成
//   0＝1號咚、1＝1號喀、2＝2號咚、3＝2號喀，每塊板子分別燒錄。

let role = 0
const GROUP = 27 // 無線電群組：V1、V2 要一樣；隔壁班干擾時兩邊一起改成別的數字

radio.setGroup(GROUP)
radio.setTransmitPower(7)
pins.setPull(DigitalPin.P0, PinPullMode.PullUp)

const imgNum = [images.createImage(`
    . . # . .
    . # # . .
    . . # . .
    . . # . .
    . # # # .
    `), images.createImage(`
    . # # . .
    . . . # .
    . . # . .
    . # . . .
    . # # # .
    `)]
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
const imgHit = images.createImage(`
    . . . . .
    . . . . #
    . . . # .
    # . # . .
    . # . . .
    `)

function player() { return Math.idiv(role, 2) + 1 }
function kind() { return role % 2 + 1 } // 1＝咚、2＝喀

let lastP0 = 1
let lastA = false
let tHit = 0
let busyUntil = 0
let shown = -1

function draw(now: number) {
    const phase = Math.idiv(now, 700) % 2
    if (phase == shown) return
    shown = phase
    if (phase == 0) imgNum[player() - 1].plotImage(0)
    else if (kind() == 1) imgDon.plotImage(0)
    else imgKa.plotImage(0)
}

function hit() {
    radio.sendNumber(player() * 10 + kind())
    imgHit.plotImage(0)
    busyUntil = input.runningTime() + 150
    shown = -1
}

input.onButtonPressed(Button.B, function () {
    role = (role + 1) % 4
    busyUntil = 0
    shown = -1
})

control.inBackground(function () {
    while (true) {
        const now = input.runningTime()
        const p0 = pins.digitalReadPin(DigitalPin.P0)
        const a = input.buttonIsPressed(Button.A)
        if (((p0 == 0 && lastP0 == 1) || (a && !lastA)) && now - tHit > 60) {
            tHit = now
            hit()
        }
        lastP0 = p0
        lastA = a
        if (now > busyUntil) draw(now)
        basic.pause(2)
    }
})
