# --- 1981 BOOT SEQUENCE ---
music.set_volume(65)
radio.set_group(81)

basic.show_leds("""
    # . # . #
    . # . # .
    # . # . #
    . # . # .
    # . # . #
    """)
music.play(music.tone_playable(523, music.beat(BeatFraction.EIGHTH)), music.PlaybackMode.IN_BACKGROUND)
basic.pause(400)
basic.show_string("ROM OK", 45)
basic.show_string("HIGHER FUNCTIONS", 45)
basic.show_string("POLYBIUS 81 V1.10", 50)

# 8 radial lanes from center (2, 2) to outer edge
outer_x = [2, 4, 4, 4, 2, 0, 0, 0]
outer_y = [0, 0, 2, 4, 4, 4, 2, 0]
mid_x   = [2, 3, 3, 3, 2, 1, 1, 1]
mid_y   = [1, 1, 2, 3, 3, 3, 2, 1]

ship_lane = 4
enemy_lane = randint(0, 7)
enemy_step = 0
boss_hp = 0
hits = 0
level = 1
tick = 0
surge_sent_timer = 0
speed_tiers = [12, 9, 6, 4, 2]

def reset_game():
    global level, hits, enemy_step, enemy_lane, boss_hp, surge_sent_timer
    level = 1
    hits = 0
    enemy_step = 0
    boss_hp = 0
    surge_sent_timer = 0
    enemy_lane = randint(0, 7)

# --- INCOMING WIRELESS RADIO EVENTS ---
def on_received_string(receivedString):
    global enemy_step
    if receivedString == "SURGE":
        # Visual Incoming Radio Warning: X-Cross glitch + low warning tone
        music.play(music.tone_playable(294, music.beat(BeatFraction.EIGHTH)), music.PlaybackMode.IN_BACKGROUND)
        basic.show_leds("""
            # . . . #
            . # . # .
            . . # . .
            . # . # .
            # . . . #
            """)
        basic.pause(120)
        enemy_step = min(2, enemy_step + 1)
    elif receivedString == "WIN":
        music.play(music.tone_playable(784, music.beat(BeatFraction.HALF)), music.PlaybackMode.IN_BACKGROUND)
        basic.show_string("2P VICTORY!", 50)
        reset_game()

radio.on_received_string(on_received_string)

def get_tilt_lane(cur: number):
    ax = input.acceleration(Dimension.X)
    ay = input.acceleration(Dimension.Y)
    if abs(ax) < 180 and abs(ay) < 180:
        return cur
    angle = Math.atan2(ay, ax) * 180 / Math.PI
    shifted = (angle + 90 + 22.5) % 360
    if shifted < 0:
        shifted += 360
    return int(shifted // 45)

def galaxy_warp():
    music.play(music.tone_playable(659, music.beat(BeatFraction.EIGHTH)), music.PlaybackMode.IN_BACKGROUND)
    for s in range(12):
        basic.clear_screen()
        led.plot_brightness(2, 2, 255)
        p1 = s % 8
        p2 = (s + 4) % 8
        led.plot_brightness(mid_x[p1], mid_y[p1], 180)
        led.plot_brightness(mid_x[p2], mid_y[p2], 180)
        led.plot_brightness(outer_x[p1], outer_y[p1], 100)
        led.plot_brightness(outer_x[p2], outer_y[p2], 100)
        basic.pause(60)

def ganzfeld_wash():
    for x in range(5):
        for y in range(5):
            led.plot_brightness(x, y, 150)
    basic.pause(1400)
    basic.show_icon(IconNames.SKULL)
    basic.pause(220)
    for x in range(5):
        for y in range(5):
            led.plot_brightness(x, y, 150)
    basic.pause(900)
    basic.show_string("1981", 50)

while True:
    bg_stage = (level - 1) % 4
    basic.clear_screen()

    # 1. DRAW SHIFTING BACKGROUNDS
    if bg_stage == 1:
        ring = (tick // 2) % 3
        if ring == 0:
            led.plot_brightness(2, 2, 80)
        elif ring == 1:
            for i in range(8):
                led.plot_brightness(mid_x[i], mid_y[i], 70)
        else:
            for i in range(8):
                led.plot_brightness(outer_x[i], outer_y[i], 60)

    elif bg_stage == 2:
        arm1 = tick % 8
        arm2 = (tick + 4) % 8
        led.plot_brightness(2, 2, 90)
        led.plot_brightness(mid_x[arm1], mid_y[arm1], 80)
        led.plot_brightness(mid_x[arm2], mid_y[arm2], 80)
        led.plot_brightness(outer_x[(arm1 + 1) % 8], outer_y[(arm1 + 1) % 8], 60)
        led.plot_brightness(outer_x[(arm2 + 1) % 8], outer_y[(arm2 + 1) % 8], 60)

    elif bg_stage == 3:
        rib = tick % 3
        if rib == 0:
            for y in range(3):
                led.plot_brightness(2, y, 100)
        elif rib == 1:
            for pt in [[1,0],[1,1],[1,2],[2,3],[3,2],[3,1],[3,0]]:
                led.plot_brightness(pt[0], pt[1], 100)
        else:
            for pt in [[0,0],[0,1],[0,2],[1,3],[2,4],[3,3],[4,2],[4,1],[4,0]]:
                led.plot_brightness(pt[0], pt[1], 100)

    # 2. TILT ORBIT + FIRE
    ship_lane = get_tilt_lane(ship_lane)

    if input.button_is_pressed(Button.A) or input.button_is_pressed(Button.B):
        music.play(music.tone_playable(740, music.beat(BeatFraction.SIXTEENTH)), music.PlaybackMode.IN_BACKGROUND)
        led.plot_brightness(2, 2, 160)
        led.plot_brightness(mid_x[ship_lane], mid_y[ship_lane], 160)
        led.plot_brightness(outer_x[ship_lane], outer_y[ship_lane], 255)

        if ship_lane == enemy_lane:
            if boss_hp > 1:
                boss_hp -= 1
                enemy_step = 0
                music.play(music.tone_playable(380, music.beat(BeatFraction.SIXTEENTH)), music.PlaybackMode.IN_BACKGROUND)
            else:
                hits += 1
                enemy_step = 0
                enemy_lane = randint(0, 7)

                # Send a wireless radio surge every 3 hits + trigger corner antenna pulse!
                if hits % 3 == 0:
                    radio.send_string("SURGE")
                    surge_sent_timer = 3
                    music.play(music.tone_playable(1047, music.beat(BeatFraction.SIXTEENTH)), music.PlaybackMode.IN_BACKGROUND)

                if hits % 4 == 0:
                    level += 1
                    galaxy_warp()
                    boss_hp = 2 if (level % 4 == 0) else 0
                    if (level - 1) % 4 == 0:
                        ganzfeld_wash()

    # 3. VISUAL OUTGOING RADIO INDICATOR (4-Corner Antenna Pulse)
    if surge_sent_timer > 0:
        led.plot_brightness(0, 0, 255)
        led.plot_brightness(4, 0, 255)
        led.plot_brightness(0, 4, 255)
        led.plot_brightness(4, 4, 255)
        surge_sent_timer -= 1

    # 4. DRAW ENEMY, BOSS CORE & PLAYER SHIP
    enemy_bright = 255 if boss_hp > 0 else 200
    if enemy_step == 0:
        led.plot_brightness(2, 2, enemy_bright)
    elif enemy_step == 1:
        led.plot_brightness(mid_x[enemy_lane], mid_y[enemy_lane], enemy_bright)
    else:
        led.plot_brightness(outer_x[enemy_lane], outer_y[enemy_lane], enemy_bright)

    if boss_hp > 0:
        led.plot_brightness(2, 2, 220)

    led.plot_brightness(outer_x[ship_lane], outer_y[ship_lane], 255)

    # 5. ENEMY MOVEMENT & CRT GAME OVER
    tier = min(4, (level - 1) // 2)
    if tick % speed_tiers[tier] == 0:
        enemy_step += 1
        if enemy_step > 2:
            radio.send_string("WIN")
            basic.show_leds("""
                . . . . .
                . . . . .
                # # # # #
                . . . . .
                . . . . .
                """)
            basic.pause(150)
            basic.show_leds("""
                . . . . .
                . . . . .
                . . # . .
                . . . . .
                . . . . .
                """)
            basic.pause(150)
            basic.show_icon(IconNames.SKULL)
            basic.pause(500)
            basic.show_string("GAME OVER LVL:" + str(level), 55)
            reset_game()

    tick += 1
    basic.pause(90)
