import pyautogui
import time


key_to_press = 'a'
cooldown = 5
total_presses = 100
duration = 10


print(f"Waiting for {cooldown} seconds...")
time.sleep(cooldown)

print(f"Starting to press '{key_to_press}' {total_presses} times over {duration} seconds...")

start_time = time.perf_counter()
for i in range(total_presses):
    pyautogui.press(key_to_press)
    next_press_time = start_time + (i + 1) * (duration / total_presses)
    while time.perf_counter() < next_press_time:
        time.sleep(0.0005)

print("Done!")