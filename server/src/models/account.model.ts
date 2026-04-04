export interface AccountCreation {
    username: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
}

export interface RegistrationData extends AccountCreation {
    confirmPassword: string;
}

export interface Account extends Omit<AccountCreation, 'password'> {
    accountId: string;
    password?: string;
    createdAt: string | Date;
    updatedAt: string | Date;
}
