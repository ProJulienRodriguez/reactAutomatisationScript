import { DemonscanAutomation } from './browser.js';
export type ReactionType = 'like' | 'dislike' | 'heart' | 'thumbs-up' | 'thumbs-down';
export declare class ReactionHandler {
    private automation;
    constructor(automation: DemonscanAutomation);
    addReaction(reactionType?: ReactionType): Promise<boolean>;
    private getReactionSelectors;
    private findReactionByText;
    getReactionCount(reactionType: ReactionType): Promise<number>;
    hasReacted(reactionType: ReactionType): Promise<boolean>;
}
//# sourceMappingURL=reaction-handler.d.ts.map