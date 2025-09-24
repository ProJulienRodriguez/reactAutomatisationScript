import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
export class MangaHelper {
    config;
    constructor() {
        this.config = this.loadConfig();
    }
    loadConfig() {
        try {
            const configPath = path.join(process.cwd(), 'config.json');
            const configData = fs.readFileSync(configPath, 'utf-8');
            return JSON.parse(configData);
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors du chargement de la configuration:'), error);
            throw error;
        }
    }
    getPopularMangas() {
        return this.config.popularMangas;
    }
    getMangaUrl(mangaKey) {
        return this.config.popularMangas[mangaKey] || null;
    }
    listPopularMangas() {
        console.log(chalk.blue('📚 Mangas populaires disponibles:'));
        console.log(chalk.blue('================================'));
        const mangas = this.getPopularMangas();
        const mangaKeys = Object.keys(mangas);
        mangaKeys.forEach((key, index) => {
            const url = mangas[key];
            const mangaName = key.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            console.log(chalk.cyan(`${index + 1}. ${mangaName}`));
            console.log(chalk.gray(`   Clé: ${key}`));
            console.log(chalk.gray(`   URL: ${url}`));
            console.log('');
        });
    }
    getReactionTypes() {
        return this.config.reactionTypes;
    }
    getDefaultSettings() {
        return this.config.defaultSettings;
    }
    getLimits() {
        return this.config.limits;
    }
    validateRepetitions(repetitions) {
        const limits = this.getLimits();
        return repetitions >= 1 && repetitions <= limits.maxRepetitions;
    }
    validateDelay(delay) {
        const limits = this.getLimits();
        return delay >= limits.minDelay && delay <= limits.maxDelay;
    }
    validateReaction(reaction) {
        return this.config.reactionTypes.includes(reaction);
    }
    getMangaSuggestions(searchTerm) {
        const mangas = this.getPopularMangas();
        const searchLower = searchTerm.toLowerCase();
        return Object.keys(mangas).filter(key => key.toLowerCase().includes(searchLower) ||
            mangas[key].toLowerCase().includes(searchLower));
    }
}
//# sourceMappingURL=manga-helper.js.map