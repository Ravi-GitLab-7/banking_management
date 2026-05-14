#include <stdio.h>
#include "account.h"

static void print_menu(void)
{
    printf("\n\n*** Bank Management System ***");
    printf("\n1. Create Account");
    printf("\n2. Deposit Money");
    printf("\n3. Withdraw Money");
    printf("\n4. Check Balance");
    printf("\n5. Exit");
    printf("\nEnter your choice: ");
}

int main()
{
    while (1)
    {
        int choice;
        print_menu();
        if (scanf("%d", &choice) != 1)
        {
            printf("\nInvalid input! Please enter a number from 1 to 5.\n");
            return 1;
        }

        switch (choice)
        {
        case 1:
            create_account();
            break;
        case 2:
            deposit_money();
            break;
        case 3:
            withdraw_money();
            break;
        case 4:
            check_balance();
            break;
        case 5:
            printf("\nClosing the bank. Thanks for visiting.\n");
            return 0;
        default:
            printf("\nInvalid choice!\n");
            break;
        }
    }
}
