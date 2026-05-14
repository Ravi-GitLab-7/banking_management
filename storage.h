#ifndef STORAGE_H
#define STORAGE_H

#include <stdio.h>

extern const char *ACCOUNT_FILE;
FILE *open_account_file(const char *mode);

#endif
