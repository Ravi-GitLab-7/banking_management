CC = gcc
CFLAGS = -Wall -Wextra -O2
TARGET = bank
SRCS = main.c account.c storage.c

.PHONY: all run clean test

all: $(TARGET)

$(TARGET): $(SRCS)
	$(CC) $(CFLAGS) $(SRCS) -o $(TARGET)

run: $(TARGET)
	./$(TARGET)

clean:
	rm -f $(TARGET)

test:
	./tests/test_cli.sh
