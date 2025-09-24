import chalk from 'chalk';
export class ReactionHandler {
    automation;
    constructor(automation) {
        this.automation = automation;
    }
    async addReaction(reactionType = 'like') {
        try {
            console.log(chalk.blue(`👍 Ajout d'une réaction: ${reactionType}`));
            // Sélecteurs possibles pour les boutons de réaction
            const reactionSelectors = this.getReactionSelectors(reactionType);
            let reactionAdded = false;
            for (const selector of reactionSelectors) {
                try {
                    const isVisible = await this.automation.isElementVisible(selector);
                    if (isVisible) {
                        // Vérification que c'est bien un bouton de réaction
                        const isValidReaction = await this.automation.getPage()?.evaluate((sel) => {
                            const el = document.querySelector(sel);
                            if (!el)
                                return false;
                            // Vérifier que c'est dans la section des réactions
                            const isInReactionsSection = el.closest('.chapter-reactions') || el.closest('.comments-section');
                            if (!isInReactionsSection)
                                return false;
                            // Vérifier que c'est bien un élément de réaction
                            const hasReactionClass = el.classList.contains('reaction');
                            const hasDataReaction = el.hasAttribute('data-reaction');
                            // Vérifier que ce n'est pas une publicité
                            const text = el.textContent?.toLowerCase() || '';
                            const isAd = text.includes('alibaba') || text.includes('amazon') ||
                                text.includes('buy') || text.includes('shop');
                            return (hasReactionClass || hasDataReaction) && !isAd;
                        }, selector);
                        if (!isValidReaction) {
                            console.log(chalk.yellow(`⚠️  Élément non valide pour une réaction, ignoré: ${selector}`));
                            continue;
                        }
                        console.log(chalk.green(`✅ Bouton de réaction trouvé: ${selector}`));
                        // Attendre un peu avant de cliquer (délai réduit)
                        await new Promise(resolve => setTimeout(resolve, 200));
                        // Scroller vers l'élément pour s'assurer qu'il est visible
                        try {
                            await this.automation.getPage()?.evaluate((sel) => {
                                const el = document.querySelector(sel);
                                if (el) {
                                    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                }
                            }, selector);
                            await new Promise(resolve => setTimeout(resolve, 200));
                        }
                        catch (error) {
                            console.log(chalk.yellow(`⚠️  Impossible de scroller vers l'élément`));
                        }
                        // Double-clic pour les réactions (comportement du site)
                        try {
                            // Premier clic
                            await this.automation.clickElement(selector);
                            console.log(chalk.blue(`🖱️  Premier clic effectué`));
                            await new Promise(resolve => setTimeout(resolve, 200));
                            // Deuxième clic
                            await this.automation.clickElement(selector);
                            console.log(chalk.blue(`🖱️  Deuxième clic effectué`));
                        }
                        catch (error) {
                            console.log(chalk.yellow(`⚠️  Clic normal échoué, essai avec JavaScript`));
                            // Méthode 2: Double-clic avec JavaScript
                            await this.automation.getPage()?.evaluate((sel) => {
                                const el = document.querySelector(sel);
                                if (el) {
                                    // Premier clic
                                    el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
                                    el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true }));
                                    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
                                    el.click();
                                    // Attendre un peu
                                    setTimeout(() => {
                                        // Deuxième clic
                                        el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
                                        el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true }));
                                        el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
                                        el.click();
                                    }, 500);
                                }
                            }, selector);
                            console.log(chalk.blue(`🖱️  Double-clic JavaScript effectué`));
                        }
                        // Attendre après le clic pour que la réaction soit enregistrée (délai réduit)
                        await new Promise(resolve => setTimeout(resolve, 500));
                        // Vérifier si la réaction a été ajoutée (le nombre a changé)
                        try {
                            const newCount = await this.automation.getPage()?.evaluate((sel) => {
                                const el = document.querySelector(sel);
                                if (el) {
                                    const countSpan = el.querySelector('.reaction-count');
                                    return countSpan ? countSpan.textContent : null;
                                }
                                return null;
                            }, selector);
                            if (newCount) {
                                console.log(chalk.green(`✅ Réaction ${reactionType} ajoutée ! Nouveau compte: ${newCount}`));
                            }
                            else {
                                console.log(chalk.yellow(`⚠️  Réaction ${reactionType} cliquée mais compte non vérifié`));
                            }
                        }
                        catch (error) {
                            console.log(chalk.yellow(`⚠️  Impossible de vérifier le compte de réaction`));
                        }
                        reactionAdded = true;
                        break;
                    }
                }
                catch (error) {
                    // Continuer avec le sélecteur suivant
                    continue;
                }
            }
            if (!reactionAdded) {
                // Essayer de trouver le bouton par analyse du texte
                reactionAdded = await this.findReactionByText(reactionType);
            }
            if (reactionAdded) {
                console.log(chalk.green(`✅ Réaction ${reactionType} ajoutée avec succès`));
            }
            else {
                console.log(chalk.yellow(`⚠️  Aucun bouton de réaction ${reactionType} trouvé`));
            }
            return reactionAdded;
        }
        catch (error) {
            console.error(chalk.red(`❌ Erreur lors de l'ajout de la réaction ${reactionType}:`), error);
            return false;
        }
    }
    getReactionSelectors(reactionType) {
        const baseSelectors = {
            'like': [
                // Sélecteurs spécifiques pour demonicscans.org - PRIORITÉ HAUTE
                '.chapter-reactions .reaction[data-reaction="1"]',
                '.comments-section .reaction[data-reaction="1"]',
                '.chapter-reactions [data-reaction="1"]',
                '.comments-section [data-reaction="1"]',
                '[data-reaction="1"]' // Fallback
            ],
            'dislike': [
                // Sélecteurs spécifiques pour demonicscans.org - PRIORITÉ HAUTE
                '.chapter-reactions .reaction[data-reaction="3"]',
                '.comments-section .reaction[data-reaction="3"]',
                '.chapter-reactions [data-reaction="3"]',
                '.comments-section [data-reaction="3"]',
                '[data-reaction="3"]' // Fallback
            ],
            'heart': [
                // Sélecteurs spécifiques pour demonicscans.org - PRIORITÉ HAUTE
                '.chapter-reactions .reaction[data-reaction="2"]',
                '.comments-section .reaction[data-reaction="2"]',
                '.chapter-reactions [data-reaction="2"]',
                '.comments-section [data-reaction="2"]',
                '[data-reaction="2"]' // Fallback
            ],
            'thumbs-up': [
                // Sélecteurs spécifiques pour demonicscans.org - PRIORITÉ HAUTE
                '.chapter-reactions .reaction[data-reaction="1"]',
                '.comments-section .reaction[data-reaction="1"]',
                '.chapter-reactions [data-reaction="1"]',
                '.comments-section [data-reaction="1"]',
                '[data-reaction="1"]' // Fallback
            ],
            'thumbs-down': [
                // Sélecteurs spécifiques pour demonicscans.org - PRIORITÉ HAUTE
                '.chapter-reactions .reaction[data-reaction="3"]',
                '.comments-section .reaction[data-reaction="3"]',
                '.chapter-reactions [data-reaction="3"]',
                '.comments-section [data-reaction="3"]',
                '[data-reaction="3"]' // Fallback
            ]
        };
        return baseSelectors[reactionType] || baseSelectors['like'];
    }
    async findReactionByText(reactionType) {
        try {
            const page = this.automation.getPage();
            if (!page)
                return false;
            const reactionTexts = {
                'like': ['like', 'j\'aime', 'aimer', '👍', '❤️'],
                'dislike': ['dislike', 'je n\'aime pas', 'ne pas aimer', '👎'],
                'heart': ['heart', 'cœur', '❤️', '💖'],
                'thumbs-up': ['thumbs up', 'pouce vers le haut', '👍'],
                'thumbs-down': ['thumbs down', 'pouce vers le bas', '👎']
            };
            const texts = reactionTexts[reactionType] || reactionTexts['like'];
            for (const text of texts) {
                try {
                    const element = await page.evaluate((searchText) => {
                        const buttons = Array.from(document.querySelectorAll('button, a, [role="button"]'));
                        return buttons.find(btn => {
                            const btnText = btn.textContent?.toLowerCase() || '';
                            const btnTitle = btn.getAttribute('title')?.toLowerCase() || '';
                            return btnText.includes(searchText.toLowerCase()) || btnTitle.includes(searchText.toLowerCase());
                        });
                    }, text);
                    if (element) {
                        console.log(chalk.green(`✅ Bouton de réaction trouvé par texte: "${text}"`));
                        await page.click('button, a, [role="button"]');
                        return true;
                    }
                }
                catch (error) {
                    continue;
                }
            }
            return false;
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors de la recherche de réaction par texte:'), error);
            return false;
        }
    }
    async getReactionCount(reactionType) {
        try {
            const page = this.automation.getPage();
            if (!page)
                return 0;
            const count = await page.evaluate((type) => {
                const selectors = [
                    `[data-reaction="${type}"] .count`,
                    `[data-reaction="${type}"] .reaction-count`,
                    `.${type}-count`,
                    `.reaction-${type} .count`,
                    `[data-action="${type}"] .count`
                ];
                for (const selector of selectors) {
                    const element = document.querySelector(selector);
                    if (element && element.textContent) {
                        const count = parseInt(element.textContent.trim());
                        if (!isNaN(count))
                            return count;
                    }
                }
                return 0;
            }, reactionType);
            return count;
        }
        catch (error) {
            console.error(chalk.red(`❌ Erreur lors de la récupération du nombre de réactions ${reactionType}:`), error);
            return 0;
        }
    }
    async hasReacted(reactionType) {
        try {
            const page = this.automation.getPage();
            if (!page)
                return false;
            const hasReacted = await page.evaluate((type) => {
                const selectors = [
                    `[data-reaction="${type}"].active`,
                    `[data-reaction="${type}"].selected`,
                    `[data-reaction="${type}"].reacted`,
                    `.${type}-btn.active`,
                    `.${type}-btn.selected`,
                    `.${type}-btn.reacted`
                ];
                for (const selector of selectors) {
                    const element = document.querySelector(selector);
                    if (element)
                        return true;
                }
                return false;
            }, reactionType);
            return hasReacted;
        }
        catch (error) {
            console.error(chalk.red(`❌ Erreur lors de la vérification de la réaction ${reactionType}:`), error);
            return false;
        }
    }
}
//# sourceMappingURL=reaction-handler.js.map