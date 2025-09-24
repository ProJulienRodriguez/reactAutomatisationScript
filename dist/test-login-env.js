import { DemonscanAutomation } from './automation/browser.js';
import { LoginHandler } from './automation/login-handler.js';
import { EnvConfig } from './config/env-config.js';
import chalk from 'chalk';
async function testLoginWithEnv() {
    console.log(chalk.blue('🔧 Test de connexion avec configuration .env'));
    // Vérifier la configuration
    const config = EnvConfig.getInstance();
    console.log(chalk.yellow('\n📋 Vérification de la configuration...'));
    config.displayConfig();
    if (!config.validateConfig()) {
        console.log(chalk.red('\n❌ Configuration invalide. Veuillez corriger le fichier .env'));
        process.exit(1);
    }
    const automation = new DemonscanAutomation({
        headless: false, // Mode visible pour voir ce qui se passe
        delay: 2000
    });
    try {
        await automation.initialize();
        console.log(chalk.green('✅ Navigateur initialisé'));
        const loginHandler = new LoginHandler(automation);
        // Vérifier le statut de connexion initial
        console.log(chalk.blue('\n🔍 Vérification du statut de connexion...'));
        const isLoggedIn = await loginHandler.checkLoginStatus();
        if (isLoggedIn) {
            console.log(chalk.green('✅ Déjà connecté !'));
        }
        else {
            console.log(chalk.yellow('🔐 Connexion nécessaire...'));
            // Naviguer vers la page de connexion
            const loginPageFound = await loginHandler.navigateToLoginPage();
            if (loginPageFound) {
                console.log(chalk.green('✅ Page de connexion trouvée'));
                // Effectuer la connexion
                const loginSuccess = await loginHandler.performLogin();
                if (loginSuccess) {
                    console.log(chalk.green('🎉 Connexion réussie !'));
                    // Tester la recherche de réactions sur une page de manga
                    console.log(chalk.blue('\n🔍 Test de recherche de réactions sur une page de manga...'));
                    await automation.navigateTo('https://demonicscans.org/manga/martial-peak');
                    await new Promise(resolve => setTimeout(resolve, 3000));
                    // Chercher des boutons de réaction
                    const reactionButtons = await automation.getPage()?.evaluate(() => {
                        const buttons = Array.from(document.querySelectorAll('button, a, [role="button"], [class*="like"], [class*="heart"], [class*="thumbs"]'));
                        return buttons.filter(btn => {
                            const text = btn.textContent?.toLowerCase() || '';
                            const className = btn.className?.toLowerCase() || '';
                            return text.includes('like') || text.includes('dislike') || text.includes('heart') ||
                                className.includes('like') || className.includes('heart') || className.includes('thumbs');
                        }).map(btn => ({
                            text: btn.textContent?.trim(),
                            className: btn.className,
                            tagName: btn.tagName,
                            id: btn.id
                        }));
                    });
                    console.log(chalk.cyan('\n👍 Boutons de réaction trouvés:'));
                    reactionButtons?.forEach((btn, i) => {
                        console.log(`${i + 1}. [${btn.tagName}] "${btn.text}" (class: ${btn.className}, id: ${btn.id})`);
                    });
                    if (reactionButtons && reactionButtons.length > 0) {
                        console.log(chalk.green('✅ Des boutons de réaction ont été trouvés !'));
                        console.log(chalk.blue('🎯 Le script peut maintenant fonctionner avec ces boutons'));
                    }
                    else {
                        console.log(chalk.yellow('⚠️  Aucun bouton de réaction trouvé sur cette page'));
                        console.log(chalk.blue('💡 Essayez de naviguer vers un chapitre spécifique'));
                    }
                    // Tester la navigation vers un chapitre
                    console.log(chalk.blue('\n📖 Test de navigation vers un chapitre...'));
                    // Chercher des liens de chapitres
                    const chapterLinks = await automation.getPage()?.evaluate(() => {
                        const links = Array.from(document.querySelectorAll('a')).filter(link => {
                            const href = link.getAttribute('href')?.toLowerCase() || '';
                            const text = link.textContent?.toLowerCase() || '';
                            return href.includes('chapter') || href.includes('chapitre') ||
                                text.includes('chapter') || text.includes('chapitre');
                        });
                        return links.slice(0, 5).map(link => ({
                            text: link.textContent?.trim(),
                            href: link.getAttribute('href')
                        }));
                    });
                    console.log(chalk.cyan('📑 Liens de chapitres trouvés:'));
                    chapterLinks?.forEach((link, i) => {
                        console.log(`${i + 1}. "${link.text}" -> ${link.href}`);
                    });
                    if (chapterLinks && chapterLinks.length > 0) {
                        console.log(chalk.green('✅ Des chapitres ont été trouvés !'));
                        console.log(chalk.blue('🎯 Le script peut naviguer entre les chapitres'));
                    }
                    else {
                        console.log(chalk.yellow('⚠️  Aucun chapitre trouvé sur cette page'));
                    }
                }
                else {
                    console.log(chalk.red('❌ Échec de la connexion'));
                    console.log(chalk.yellow('💡 Vérifiez vos identifiants dans le fichier .env'));
                }
            }
            else {
                console.log(chalk.red('❌ Page de connexion non trouvée'));
            }
        }
    }
    catch (error) {
        console.error(chalk.red('❌ Erreur lors du test de connexion:'), error);
    }
    finally {
        console.log(chalk.blue('\n⏸️  Appuyez sur Entrée pour fermer le navigateur...'));
        await new Promise(resolve => {
            process.stdin.once('data', () => resolve(undefined));
        });
        await automation.close();
    }
}
testLoginWithEnv().catch(console.error);
//# sourceMappingURL=test-login-env.js.map