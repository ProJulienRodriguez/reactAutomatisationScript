#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import { DemonscanAutomation } from './automation/browser.js';
import { MangaNavigator } from './automation/manga-navigator.js';
import { ReactionHandler } from './automation/reaction-handler.js';
import { EnvConfig } from './config/env-config.js';
const program = new Command();
program
    .name('demonscan')
    .description('Script d\'automatisation pour demonicscans.org')
    .version('1.0.0');
program
    .command('automate')
    .description('Automatiser les réactions sur un manga')
    .requiredOption('-u, --url <url>', 'URL du premier chapitre sur demonicscans.org')
    .option('-r, --repetitions <number>', 'Nombre de répétitions (défaut: 50)', '50')
    .option('-d, --delay <number>', 'Délai entre les actions en ms (défaut: 2000)', '2000')
    .option('--headless', 'Lancer le navigateur en mode headless', false)
    .option('--reaction <type>', 'Type de réaction (like/dislike)', 'like')
    .option('--keep-open', 'Garder le navigateur ouvert après les récurrences (pour debug)')
    .action(async (options) => {
    let automation = null;
    try {
        console.log(chalk.blue('🚀 Démarrage de l\'automatisation...'));
        // Vérifier la configuration
        const config = EnvConfig.getInstance();
        if (!config.validateConfig()) {
            console.error(chalk.red('❌ Configuration invalide. Vérifiez votre fichier .env'));
            process.exit(1);
        }
        const repetitions = parseInt(options.repetitions);
        const delay = parseInt(options.delay);
        if (repetitions < 1 || repetitions > 1000) {
            console.error(chalk.red('❌ Le nombre de répétitions doit être entre 1 et 1000'));
            process.exit(1);
        }
        automation = new DemonscanAutomation({
            headless: options.headless,
            delay: delay
        });
        const navigator = new MangaNavigator(automation);
        const reactionHandler = new ReactionHandler(automation);
        await automation.initialize();
        // Injecter les cookies de connexion depuis les variables d'environnement
        console.log(chalk.blue('🍪 Injection des cookies de connexion...'));
        try {
            const page = automation.getPage();
            const config = EnvConfig.getInstance().getConfig();
            if (page && config.cookies.demontemp) {
                // Cookies de connexion depuis .env
                await page.setCookie({ name: 'demontemp', value: config.cookies.demontemp, domain: '.demonicscans.org' }, { name: 'subdemon', value: config.cookies.subdemon, domain: '.demonicscans.org' }, { name: 'useruid', value: config.cookies.useruid, domain: '.demonicscans.org' }, { name: 'demon', value: config.cookies.demon, domain: '.demonicscans.org' });
                console.log(chalk.green('✅ Cookies injectés avec succès depuis .env'));
            }
            else {
                console.log(chalk.yellow('⚠️  Aucun cookie configuré dans .env, connexion normale'));
            }
        }
        catch (error) {
            console.log(chalk.yellow('⚠️  Erreur lors de l\'injection des cookies:'), error);
        }
        // Avec les cookies injectés, on va directement sur le chapitre
        console.log(chalk.blue('🎯 Navigation directe vers le chapitre...'));
        console.log(chalk.yellow(`📖 URL du chapitre: ${options.url}`));
        // Navigation directe vers le chapitre
        await automation.navigateTo(options.url);
        // Attendre que la page se charge (délai réduit)
        console.log(chalk.blue('⏳ Attente du chargement de la page...'));
        await new Promise(resolve => setTimeout(resolve, 1500));
        // Fermer les popups si nécessaire (désactivé temporairement)
        console.log(chalk.blue('🔍 Vérification des popups...'));
        // await automation.closePopups();
        // Attendre que la page se stabilise (délai réduit)
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log(chalk.green(`🔄 Début de l'automatisation (${repetitions} répétitions)`));
        for (let i = 1; i <= repetitions; i++) {
            console.log(chalk.cyan(`📝 Répétition ${i}/${repetitions}`));
            // Ajouter une réaction
            console.log(chalk.blue(`🎯 Tentative d'ajout de réaction ${options.reaction}...`));
            const reactionSuccess = await reactionHandler.addReaction(options.reaction);
            if (reactionSuccess) {
                console.log(chalk.green(`✅ Réaction ${options.reaction} ajoutée avec succès`));
            }
            else {
                console.log(chalk.red(`❌ Échec de l'ajout de la réaction ${options.reaction}`));
            }
            // Gérer les onglets de pub après chaque réaction
            await automation.handleNewTabs();
            // Attendre le délai (réduit pour plus de vitesse)
            if (i < repetitions) {
                const fastDelay = Math.max(500, delay / 2); // Délai réduit de moitié, minimum 500ms
                console.log(chalk.blue(`⏳ Attente de ${fastDelay}ms avant le chapitre suivant...`));
                await new Promise(resolve => setTimeout(resolve, fastDelay));
                // Passer au chapitre suivant
                console.log(chalk.blue('➡️  Recherche du chapitre suivant...'));
                const hasNextChapter = await navigator.goToNextChapter();
                if (hasNextChapter) {
                    console.log(chalk.green('✅ Navigation vers le chapitre suivant réussie'));
                    // Gérer les onglets de pub après navigation
                    await automation.handleNewTabs();
                }
                else {
                    console.log(chalk.yellow('⚠️  Aucun chapitre suivant trouvé. Arrêt de l\'automatisation.'));
                    break;
                }
            }
        }
        console.log(chalk.green('✅ Automatisation terminée avec succès !'));
    }
    catch (error) {
        console.error(chalk.red('❌ Erreur lors de l\'automatisation:'), error);
        // Ne pas quitter immédiatement, laisser le navigateur ouvert
    }
    finally {
        // Fermer le navigateur après les récurrences (sauf si --keep-open)
        if (options.keepOpen) {
            console.log(chalk.blue('🔍 Navigateur laissé ouvert pour inspection...'));
            console.log(chalk.yellow('Appuyez sur Ctrl+C pour fermer le script et le navigateur'));
            await new Promise(() => { }); // Attendre indéfiniment
        }
        else {
            console.log(chalk.blue('🔒 Fermeture du navigateur...'));
            try {
                if (automation) {
                    await automation.close();
                    console.log(chalk.green('✅ Navigateur fermé avec succès'));
                }
            }
            catch (error) {
                console.log(chalk.yellow('⚠️  Erreur lors de la fermeture du navigateur:'), error);
            }
        }
    }
});
program
    .command('test')
    .description('Tester la connexion au site')
    .option('--headless', 'Lancer le navigateur en mode headless', false)
    .action(async (options) => {
    let automation = null;
    try {
        console.log(chalk.blue('🧪 Test de connexion...'));
        automation = new DemonscanAutomation({
            headless: options.headless,
            delay: 1000
        });
        await automation.initialize();
        await automation.navigateTo('https://demonicscans.org/');
        const title = await automation.getPageTitle();
        console.log(chalk.green(`✅ Connexion réussie ! Titre de la page: ${title}`));
    }
    catch (error) {
        console.error(chalk.red('❌ Erreur de connexion:'), error);
        process.exit(1);
    }
    finally {
        if (automation) {
            await automation.close();
        }
    }
});
// Gestion des erreurs non capturées
process.on('unhandledRejection', (reason, promise) => {
    console.error(chalk.red('❌ Erreur non gérée:'), reason);
    process.exit(1);
});
program.parse();
//# sourceMappingURL=index.js.map