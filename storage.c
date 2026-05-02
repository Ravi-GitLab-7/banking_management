#include "storage.h"

const char *ACCOUNT_FILE = "account.dat";

FILE *open_account_file(const char *mode)
{
    return fopen(ACCOUNT_FILE, mode);
}
