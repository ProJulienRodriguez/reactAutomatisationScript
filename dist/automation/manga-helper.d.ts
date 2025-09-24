export interface MangaConfig {
    defaultSettings: {
        repetitions: number;
        delay: number;
        headless: boolean;
        reaction: string;
    };
    popularMangas: Record<string, string>;
    reactionTypes: string[];
    limits: {
        maxRepetitions: number;
        minDelay: number;
        maxDelay: number;
    };
}
export declare class MangaHelper {
    private config;
    constructor();
    private loadConfig;
    getPopularMangas(): Record<string, string>;
    getMangaUrl(mangaKey: string): string | null;
    listPopularMangas(): void;
    getReactionTypes(): string[];
    getDefaultSettings(): {
        repetitions: number;
        delay: number;
        headless: boolean;
        reaction: string;
    };
    getLimits(): {
        maxRepetitions: number;
        minDelay: number;
        maxDelay: number;
    };
    validateRepetitions(repetitions: number): boolean;
    validateDelay(delay: number): boolean;
    validateReaction(reaction: string): boolean;
    getMangaSuggestions(searchTerm: string): string[];
}
//# sourceMappingURL=manga-helper.d.ts.map