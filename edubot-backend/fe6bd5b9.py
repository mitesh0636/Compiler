# Initialize sum
total = 0

# Loop from 1 to 100
for number in range(1, 101):
    if number % 2 == 0:
        total += number

# Print the result
print("Sum of even numbers from 1 to 100 is:", total)
