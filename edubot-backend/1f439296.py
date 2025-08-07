# Generate and print first 10 Fibonacci numbers
def generate_fibonacci(n):
    fib_sequence = [0, 1]
    while len(fib_sequence) < n:
        next_term = fib_sequence[-1] + fib_sequence[-2]
        fib_sequence.append(next_term)
    return fib_sequence

# Number of terms
terms = 10
fibonacci = generate_fibonacci(terms)
print("First 10 terms of the Fibonacci sequence:")
print(fibonacci)
