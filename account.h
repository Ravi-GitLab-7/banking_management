#ifndef ACCOUNT_H
#define ACCOUNT_H

typedef struct
{
    char name[50];
    int acc_no;
    float balance;
} Account;

void create_account(void);
void deposit_money(void);
void withdraw_money(void);
void check_balance(void);

#endif
