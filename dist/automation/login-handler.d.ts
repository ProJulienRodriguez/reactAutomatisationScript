import { DemonscanAutomation } from './browser.js';
export declare class LoginHandler {
    private automation;
    constructor(automation: DemonscanAutomation);
    checkLoginStatus(): Promise<boolean>;
    findLoginElements(): Promise<{
        loginButton: string | null;
        usernameField: string | null;
        passwordField: string | null;
    }>;
    navigateToLoginPage(): Promise<boolean>;
    performLogin(): Promise<boolean>;
    logout(): Promise<boolean>;
}
//# sourceMappingURL=login-handler.d.ts.map