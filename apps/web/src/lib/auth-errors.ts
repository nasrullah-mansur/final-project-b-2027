type AuthError = { code?: string; message?: string; status: number };

const MESSAGES: Record<string, string> = {
    INVALID_EMAIL_OR_PASSWORD: "Email or password is incorrect",
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "An account with this email already exists",
    ACCOUNT_DISABLED: "This account is disabled. Please contact support",
    INVALID_TOKEN: "This link is invalid or has expired. Please request a new one",
};

export function getAuthErrorMessage(error: AuthError) {
    if (error.status === 429) return "Too many attempts. Please try again in 15 minutes";
    return MESSAGES[error.code ?? ""] ?? "Something went wrong. Please try again";
}