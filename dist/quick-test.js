import { DemonscanAutomation } from './automation/browser.js';
import { ReactionHandler } from './automation/reaction-handler.js';
import { LoginHandler } from './automation/login-handler.js';
import chalk from 'chalk';
async function quickTest() {
    console.log(chalk.blue('🚀 Test rapide sans fichier .env'));
    const automation = new DemonscanAutomation({
        headless: false, // Mode visible
        delay: 2000
    });
    try {
        await automation.initialize();
        console.log(chalk.green('✅ Navigateur initialisé'));
        // 1. Test de connexion manuelle
        console.log(chalk.blue('\n🔐 1. Test de connexion manuelle'));
        await automation.navigateTo('https://demonicscans.org/signin.php');
        await new Promise(resolve => setTimeout(resolve, 3000));
        console.log(chalk.yellow('📝 Veuillez vous connecter manuellement dans le navigateur'));
        console.log(chalk.yellow('⏸️  Appuyez sur Entrée une fois connecté...'));
        // Attendre que l'utilisateur se connecte manuellement
        await new Promise(resolve => {
            process.stdin.once('data', () => resolve(undefined));
        });
        // 2. Vérifier la connexion
        const loginHandler = new LoginHandler(automation);
        const isLoggedIn = await loginHandler.checkLoginStatus();
        if (!isLoggedIn) {
            console.log(chalk.red('❌ Vous n\'êtes pas connecté. Relancez le script.'));
            return;
        }
        console.log(chalk.green('✅ Connexion détectée !'));
        // 3. Tester avec un chapitre spécifique
        console.log(chalk.blue('\n📖 2. Test avec un chapitre spécifique'));
        // Exemple d'URL de chapitre (vous pouvez la changer)
        const chapterUrl = 'https://demonicscans.org/manga/martial-peak/chapter-1/';
        console.log(chalk.cyan(`URL du chapitre: ${chapterUrl}`));
        await automation.navigateTo(chapterUrl);
        await new Promise(resolve => setTimeout(resolve, 3000));
        const pageTitle = await automation.getPageTitle();
        console.log(chalk.cyan(`Titre de la page: ${pageTitle}`));
        // 4. Chercher des boutons de réaction
        console.log(chalk.blue('\n👍 3. Recherche de boutons de réaction'));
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
        console.log(chalk.cyan('Boutons de réaction trouvés:'));
        reactionButtons?.forEach((btn, i) => {
            console.log(`${i + 1}. [${btn.tagName}] "${btn.text}" (class: ${btn.className}, id: ${btn.id})`);
        });
        if (reactionButtons && reactionButtons.length > 0) {
            console.log(chalk.green('✅ Des boutons de réaction ont été trouvés !'));
            // 5. Tester l'ajout d'une réaction
            console.log(chalk.blue('\n🧪 4. Test d\'ajout de réaction'));
            const reactionHandler = new ReactionHandler(automation);
            const reactionAdded = await reactionHandler.addReaction('like');
            if (reactionAdded) {
                console.log(chalk.green('✅ Réaction ajoutée avec succès !'));
            }
            else {
                console.log(chalk.yellow('⚠️  Aucune réaction ajoutée'));
            }
        }
        else {
            console.log(chalk.yellow('⚠️  Aucun bouton de réaction trouvé'));
        }
        // 6. Chercher des boutons de navigation
        console.log(chalk.blue('\n➡️ 5. Recherche de boutons de navigation'));
        const navButtons = await automation.getPage()?.evaluate(() => {
            const buttons = Array.from(document.querySelectorAll('button, a, [role="button"]'));
            return buttons.filter(btn => {
                const text = btn.textContent?.toLowerCase() || '';
                const href = btn.getAttribute('href')?.toLowerCase() || '';
                return text.includes('next') || text.includes('suivant') || text.includes('chapitre') ||
                    href.includes('chapter') || href.includes('chapitre');
            }).map(btn => ({
                text: btn.textContent?.trim(),
                href: btn.getAttribute('href'),
                className: btn.className,
                tagName: btn.tagName
            }));
        });
        console.log(chalk.cyan('Boutons de navigation trouvés:'));
        navButtons?.forEach((btn, i) => {
            console.log(`${i + 1}. [${btn.tagName}] "${btn.text}" (href: ${btn.href})`);
        });
        if (navButtons && navButtons.length > 0) {
            console.log(chalk.green('✅ Des boutons de navigation ont été trouvés !'));
        }
        else {
            console.log(chalk.yellow('⚠️  Aucun bouton de navigation trouvé'));
        }
        console.log(chalk.green('\n✅ Test terminé !'));
        console.log(chalk.blue('\n💡 Si tout fonctionne, vous pouvez maintenant utiliser le script principal avec vos identifiants dans .env'));
    }
    catch (error) {
        console.error(chalk.red('❌ Erreur lors du test:'), error);
    }
    finally {
        console.log(chalk.yellow('\n⏸️  Appuyez sur Entrée pour fermer le navigateur...'));
        await new Promise(resolve => {
            process.stdin.once('data', () => resolve(undefined));
        });
        await automation.close();
    }
}
quickTest().catch(console.error);
//# sourceMappingURL=quick-test.js.map