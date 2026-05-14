#include <stdio.h>
#include <string.h>

#include "account.h"
#include "storage.h"

static int read_positive_int(const char *prompt, int *value)
{
    printf("%s", prompt);
    if (scanf("%d", value) != 1 || *value <= 0)
    {
        printf("Invalid account number. It must be a positive integer.\n");
        return 0;
    }
    return 1;
}

static int read_positive_amount(const char *prompt, float *value, const char *field_name)
{
    printf("%s", prompt);
    if (scanf("%f", value) != 1 || *value <= 0)
    {
        printf("Invalid %s amount. It must be greater than zero.\n", field_name);
        return 0;
    }
    return 1;
}

static int read_account_name(char *name, size_t size)
{
    printf("\nEnter your name: ");
    if (fgets(name, size, stdin) == NULL)
    {
        printf("Invalid name input.\n");
        return 0;
    }

    name[strcspn(name, "\n")] = '\0';
    if (name[0] == '\0')
    {
        printf("Name cannot be empty.\n");
        return 0;
    }
    return 1;
}

void create_account(void)
{
    Account account;
    FILE *account_file = open_account_file("ab+");
    if (account_file == NULL)
    {
        printf("\nUnable to open file.\n");
        return;
    }

    char c;
    do
    {
        c = getchar();
    } while (c != '\n' && c != EOF);

    if (!read_account_name(account.name, sizeof(account.name)))
    {
        fclose(account_file);
        return;
    }
    if (!read_positive_int("Enter your account number: ", &account.acc_no))
    {
        fclose(account_file);
        return;
    }
    account.balance = 0;

    fwrite(&account, sizeof(account), 1, account_file);
    fclose(account_file);
    printf("\nAccount created successfully!");
}

void deposit_money(void)
{
    FILE *account_file = open_account_file("rb+");
    if (account_file == NULL)
    {
        printf("Unable to open account file.\n");
        return;
    }

    int account_number;
    float deposit_amount;
    Account account_record;
    if (!read_positive_int("Enter your account number: ", &account_number))
    {
        fclose(account_file);
        return;
    }
    if (!read_positive_amount("Enter amount to deposit: ", &deposit_amount, "deposit"))
    {
        fclose(account_file);
        return;
    }

    while (fread(&account_record, sizeof(account_record), 1, account_file) == 1)
    {
        if (account_record.acc_no == account_number)
        {
            account_record.balance += deposit_amount;
            fseek(account_file, -((long)sizeof(account_record)), SEEK_CUR);
            fwrite(&account_record, sizeof(account_record), 1, account_file);
            fclose(account_file);
            printf("Successfully deposited Rs.%.2f. New balance: Rs.%.2f\n", deposit_amount, account_record.balance);
            return;
        }
    }

    fclose(account_file);
    printf("Deposit failed: account number %d was not found in records.\n", account_number);
}

void withdraw_money(void)
{
    FILE *account_file = open_account_file("rb+");
    if (account_file == NULL)
    {
        printf("\nUnable to open the account file.\n");
        return;
    }

    int account_number;
    float withdrawal_amount;
    Account account_record;
    if (!read_positive_int("Enter your account number: ", &account_number))
    {
        fclose(account_file);
        return;
    }
    if (!read_positive_amount("Enter the amount you wish to withdraw: ", &withdrawal_amount, "withdrawal"))
    {
        fclose(account_file);
        return;
    }

    while (fread(&account_record, sizeof(account_record), 1, account_file) == 1)
    {
        if (account_record.acc_no == account_number)
        {
            if (account_record.balance >= withdrawal_amount)
            {
                account_record.balance -= withdrawal_amount;
                fseek(account_file, -((long)sizeof(account_record)), SEEK_CUR);
                fwrite(&account_record, sizeof(account_record), 1, account_file);
                printf("Successfully withdrew Rs.%.2f. Remaining balance: Rs.%.2f\n", withdrawal_amount, account_record.balance);
            }
            else
            {
                printf("Insufficient balance.\n");
            }
            fclose(account_file);
            return;
        }
    }

    fclose(account_file);
    printf("Withdrawal failed: account number %d was not found in records.\n", account_number);
}

void check_balance(void)
{
    FILE *account_file = open_account_file("rb");
    if (account_file == NULL)
    {
        printf("\nUnable to open file.\n");
        return;
    }

    int account_number;
    Account account_record;
    if (!read_positive_int("Enter your account number: ", &account_number))
    {
        fclose(account_file);
        return;
    }

    while (fread(&account_record, sizeof(account_record), 1, account_file) == 1)
    {
        if (account_record.acc_no == account_number)
        {
            printf("\nYour current balance is Rs.%.2f", account_record.balance);
            fclose(account_file);
            return;
        }
    }
    fclose(account_file);
    printf("\nAccount number %d was not found.\n", account_number);
}
