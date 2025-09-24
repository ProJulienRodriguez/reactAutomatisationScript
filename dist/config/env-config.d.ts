export interface DemonscanConfig {
    defaultDelay: number;
    defaultRepetitions: number;
    cookies: {
        demontemp: string;
        subdemon: string;
        useruid: string;
        demon: string;
    };
}
export declare class EnvConfig {
    private static instance;
    private config;
    private constructor();
    static getInstance(): EnvConfig;
    private loadConfig;
    getConfig(): DemonscanConfig;
    getDefaultDelay(): number;
    getDefaultRepetitions(): number;
    getCookies(): {
        demontemp: string;
        subdemon: string;
        useruid: string;
        demon: string;
    };
    validateConfig(): boolean;
    displayConfig(): void;
}
//# sourceMappingURL=env-config.d.ts.map