import keyboard
import time

# Configuration
key_to_press = 'a'   # Key to press
cooldown = 5         # Seconds before start
total_presses = 100  # Number of presses
duration = 10        # Duration over which to press

# Wait for cooldown
print(f"Waiting for {cooldown} seconds before starting...")
time.sleep(cooldown)

print(f"Pressing '{key_to_press}' {total_presses} times over {duration} seconds...")

start_time = time.perf_counter()

for i in range(total_presses):
    keyboard.send(key_to_press)
    next_press_time = start_time + (i + 1) * (duration / total_presses)
    while time.perf_counter() < next_press_time:
        time.sleep(0.0005)

print("Done!")
