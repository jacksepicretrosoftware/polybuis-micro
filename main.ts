function resetGame () {
    level = 1
    hits = 0
    enemyStep = 0
    bossHp = 0
    surgeSentTimer = 0
    enemyLane = randint(0, 7)
}
function getTiltLane (cur: number) {
    ax = input.acceleration(Dimension.X)
    ay = input.acceleration(Dimension.Y)
    if (Math.abs(ax) < 180 && Math.abs(ay) < 180) {
        return cur
    }
    angle = Math.atan2(ay, ax) * 180 / Math.PI
    shifted = (angle + 90 + 22.5) % 360
    if (shifted < 0) {
        shifted += 360
    }
    return Math.floor(shifted / 45)
}
// --- INCOMING WIRELESS RADIO EVENTS ---
radio.onReceivedString(function (receivedString) {
    if (receivedString == "SURGE") {
        music.play(music.tonePlayable(294, music.beat(BeatFraction.Eighth)), music.PlaybackMode.InBackground)
        basic.showLeds(`
            # . . . #
            . # . # .
            . . # . .
            . # . # .
            # . . . #
            `)
        basic.pause(120)
        enemyStep = Math.min(2, enemyStep + 1)
    } else if (receivedString == "WIN") {
        music.play(music.tonePlayable(784, music.beat(BeatFraction.Half)), music.PlaybackMode.InBackground)
        basic.showString("2P VICTORY!")
        resetGame()
    }
})
function ganzfeldWash () {
    for (let x = 0; x <= 4; x++) {
        for (let y = 0; y <= 4; y++) {
            led.plotBrightness(x, y, 150)
        }
    }
    basic.pause(1400)
    basic.showIcon(IconNames.Skull)
    basic.pause(220)
    for (let x2 = 0; x2 <= 4; x2++) {
        for (let y2 = 0; y2 <= 4; y2++) {
            led.plotBrightness(x2, y2, 150)
        }
    }
    basic.pause(900)
    basic.showString("1981")
}
function galaxyWarp () {
    music.play(music.tonePlayable(659, music.beat(BeatFraction.Eighth)), music.PlaybackMode.InBackground)
    for (let s = 0; s <= 11; s++) {
        basic.clearScreen()
        led.plotBrightness(2, 2, 255)
        p1 = s % 8
        p2 = (s + 4) % 8
        led.plotBrightness(midX[p1], midY[p1], 180)
        led.plotBrightness(midX[p2], midY[p2], 180)
        led.plotBrightness(outerX[p1], outerY[p1], 100)
        led.plotBrightness(outerX[p2], outerY[p2], 100)
        basic.pause(60)
    }
}
let tier = 0
let rib = 0
let arm2 = 0
let arm1 = 0
let tick = 0
let ring = 0
let bgStage = 0
let p2 = 0
let p1 = 0
let shifted = 0
let angle = 0
let ay = 0
let ax = 0
let surgeSentTimer = 0
let enemyStep = 0
let hits = 0
let level = 0
let enemyLane = 0
let midY: number[] = []
let midX: number[] = []
let outerY: number[] = []
let outerX: number[] = []
let bossHp = 0
// --- 1981 BOOT SEQUENCE ---
music.setVolume(65)
radio.setGroup(81)
basic.showLeds(`
    # . # . #
    . # . # .
    # . # . #
    . # . # .
    # . # . #
    `)
music.play(music.tonePlayable(523, music.beat(BeatFraction.Eighth)), music.PlaybackMode.InBackground)
basic.pause(400)
basic.showString("ROM OK")
basic.showString("HIGHER FUNCTIONS")
basic.showString("POLYBIUS 81' V1.10")
// 8 radial lanes from center (2, 2) to outer edge
outerX = [
2,
4,
4,
4,
2,
0,
0,
0
]
outerY = [
0,
0,
2,
4,
4,
4,
2,
0
]
midX = [
2,
3,
3,
3,
2,
1,
1,
1
]
midY = [
1,
1,
2,
3,
3,
3,
2,
1
]
// Hexagon Half-Pipe rib coordinates (flat X and Y arrays for clean TypeScript)
let midRibX = [
1,
1,
1,
2,
3,
3,
3
]
let midRibY = [
0,
1,
2,
3,
2,
1,
0
]
let outRibX = [
0,
0,
0,
1,
2,
3,
4,
4,
4
]
let outRibY = [
0,
1,
2,
3,
4,
3,
2,
1,
0
]
let shipLane = 4
enemyLane = randint(0, 7)
level = 1
let speedTiers = [
12,
9,
6,
4,
2
]
basic.forever(function () {
    bgStage = (level - 1) % 4
    basic.clearScreen()
    // 1. DRAW SHIFTING BACKGROUNDS
    if (bgStage == 1) {
        ring = Math.floor(tick / 2) % 3
        if (ring == 0) {
            led.plotBrightness(2, 2, 80)
        } else if (ring == 1) {
            for (let i = 0; i <= 7; i++) {
                led.plotBrightness(midX[i], midY[i], 70)
            }
        } else {
            for (let j = 0; j <= 7; j++) {
                led.plotBrightness(outerX[j], outerY[j], 60)
            }
        }
    } else if (bgStage == 2) {
        arm1 = tick % 8
        arm2 = (tick + 4) % 8
        led.plotBrightness(2, 2, 90)
        led.plotBrightness(midX[arm1], midY[arm1], 80)
        led.plotBrightness(midX[arm2], midY[arm2], 80)
        led.plotBrightness(outerX[(arm1 + 1) % 8], outerY[(arm1 + 1) % 8], 60)
        led.plotBrightness(outerX[(arm2 + 1) % 8], outerY[(arm2 + 1) % 8], 60)
    } else if (bgStage == 3) {
        rib = tick % 3
        if (rib == 0) {
            for (let y3 = 0; y3 <= 2; y3++) {
                led.plotBrightness(2, y3, 100)
            }
        } else if (rib == 1) {
            for (let k = 0; k <= midRibX.length - 1; k++) {
                led.plotBrightness(midRibX[k], midRibY[k], 100)
            }
        } else {
            for (let l = 0; l <= outRibX.length - 1; l++) {
                led.plotBrightness(outRibX[l], outRibY[l], 100)
            }
        }
    }
    // 2. TILT ORBIT + FIRE
    shipLane = getTiltLane(shipLane)
    if (input.buttonIsPressed(Button.A) || input.buttonIsPressed(Button.B)) {
        music.play(music.tonePlayable(740, music.beat(BeatFraction.Sixteenth)), music.PlaybackMode.InBackground)
        led.plotBrightness(2, 2, 160)
        led.plotBrightness(midX[shipLane], midY[shipLane], 160)
        led.plotBrightness(outerX[shipLane], outerY[shipLane], 255)
        if (shipLane == enemyLane) {
            if (bossHp > 1) {
                bossHp += 0 - 1
                enemyStep = 0
                music.play(music.tonePlayable(380, music.beat(BeatFraction.Sixteenth)), music.PlaybackMode.InBackground)
            } else {
                hits += 1
                enemyStep = 0
                enemyLane = randint(0, 7)
                // Send wireless radio surge every 3 hits + trigger 4-corner pulse
                if (hits % 3 == 0) {
                    radio.sendString("SURGE")
                    surgeSentTimer = 3
                    music.play(music.tonePlayable(1047, music.beat(BeatFraction.Sixteenth)), music.PlaybackMode.InBackground)
                }
                if (hits % 4 == 0) {
                    level += 1
                    galaxyWarp()
                    bossHp = (level % 4 == 0) ? 2 : 0
if ((level - 1) % 4 == 0) {
                        ganzfeldWash()
                    }
                }
            }
        }
    }
    // 3. VISUAL OUTGOING RADIO INDICATOR (4-Corner Antenna Pulse)
    if (surgeSentTimer > 0) {
        led.plotBrightness(0, 0, 255)
        led.plotBrightness(4, 0, 255)
        led.plotBrightness(0, 4, 255)
        led.plotBrightness(4, 4, 255)
        surgeSentTimer += 0 - 1
    }
    let enemyBright = (bossHp > 0) ? 255 : 200
if (enemyStep == 0) {
        led.plotBrightness(2, 2, enemyBright)
    } else if (enemyStep == 1) {
        led.plotBrightness(midX[enemyLane], midY[enemyLane], enemyBright)
    } else {
        led.plotBrightness(outerX[enemyLane], outerY[enemyLane], enemyBright)
    }
    if (bossHp > 0) {
        led.plotBrightness(2, 2, 220)
    }
    led.plotBrightness(outerX[shipLane], outerY[shipLane], 255)
    // 5. ENEMY MOVEMENT & CRT GAME OVER
    tier = Math.min(4, Math.floor((level - 1) / 2))
    if (tick % speedTiers[tier] == 0) {
        enemyStep += 1
        if (enemyStep > 2) {
            radio.sendString("WIN")
            basic.showLeds(`
                . . . . .
                . . . . .
                # # # # #
                . . . . .
                . . . . .
                `)
            basic.pause(150)
            basic.showLeds(`
                . . . . .
                . . . . .
                . . # . .
                . . . . .
                . . . . .
                `)
            basic.pause(150)
            basic.showIcon(IconNames.Skull)
            basic.pause(500)
            basic.showString("GAME OVER LVL:" + level)
            resetGame()
        }
    }
    tick += 1
    basic.pause(90)
})
