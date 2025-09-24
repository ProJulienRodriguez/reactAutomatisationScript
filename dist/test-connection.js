import { DemonscanAutomation } from './automation/browser.js';
import { LoginHandler } from './automation/login-handler.js';
import chalk from 'chalk';
async function testConnection() {
    console.log(chalk.blue('🔍 Test de connexion à demonicscans.org'));
    const automation = new DemonscanAutomation({
        headless: false, // Mode visible pour voir ce qui se passe
        delay: 2000
    });
    try {
        await automation.initialize();
        console.log(chalk.green('✅ Navigateur initialisé'));
        const loginHandler = new LoginHandler(automation);
        // 1. Aller sur la page d'accueil
        console.log(chalk.blue('\n📖 1. Test de la page d\'accueil'));
        await automation.navigateTo('https://demonicscans.org/');
        await new Promise(resolve => setTimeout(resolve, 3000));
        const homePageTitle = await automation.getPageTitle();
        console.log(chalk.cyan(`Titre de la page: ${homePageTitle}`));
        // 2. Vérifier le statut de connexion
        console.log(chalk.blue('\n🔐 2. Vérification du statut de connexion'));
        const isLoggedIn = await loginHandler.checkLoginStatus();
        console.log(chalk.cyan(`Statut de connexion: ${isLoggedIn ? 'Connecté' : 'Non connecté'}`));
        // 3. Aller sur la page de connexion
        console.log(chalk.blue('\n🔗 3. Test de la page de connexion'));
        await automation.navigateTo('https://demonicscans.org/signin.php');
        await new Promise(resolve => setTimeout(resolve, 3000));
        const loginPageTitle = await automation.getPageTitle();
        console.log(chalk.cyan(`Titre de la page de connexion: ${loginPageTitle}`));
        // 4. Analyser le formulaire de connexion
        console.log(chalk.blue('\n📝 4. Analyse du formulaire de connexion'));
        const formInfo = await automation.getPage()?.evaluate(() => {
            const forms = Array.from(document.querySelectorAll('form'));
            const inputs = Array.from(document.querySelectorAll('input'));
            const buttons = Array.from(document.querySelectorAll('button, input[type="submit"]'));
            const emailInputs = inputs.filter(input => {
                const type = input.getAttribute('type')?.toLowerCase() || '';
                const name = input.getAttribute('name')?.toLowerCase() || '';
                const placeholder = input.getAttribute('placeholder')?.toLowerCase() || '';
                return type === 'email' || type === 'text' ||
                    name.includes('email') || name.includes('username') ||
                    placeholder.includes('email') || placeholder.includes('username');
            });
            const passwordInputs = inputs.filter(input => {
                const type = input.getAttribute('type')?.toLowerCase() || '';
                return type === 'password';
            });
            return {
                formsCount: forms.length,
                inputsCount: inputs.length,
                buttonsCount: buttons.length,
                emailInputs: emailInputs.map(input => ({
                    type: input.getAttribute('type'),
                    name: input.getAttribute('name'),
                    placeholder: input.getAttribute('placeholder'),
                    id: input.getAttribute('id'),
                    className: input.className
                })),
                passwordInputs: passwordInputs.map(input => ({
                    type: input.getAttribute('type'),
                    name: input.getAttribute('name'),
                    placeholder: input.getAttribute('placeholder'),
                    id: input.getAttribute('id'),
                    className: input.className
                })),
                buttons: buttons.map(btn => ({
                    text: btn.textContent?.trim(),
                    type: btn.getAttribute('type'),
                    className: btn.className,
                    id: btn.id
                }))
            };
        });
        console.log(chalk.cyan('📊 Informations du formulaire:'));
        console.log(`- Formulaires trouvés: ${formInfo.formsCount}`);
        console.log(`- Champs d'entrée: ${formInfo.inputsCount}`);
        console.log(`- Boutons: ${formInfo.buttonsCount}`);
        console.log(chalk.cyan('\n📧 Champs email trouvés:'));
        formInfo.emailInputs.forEach((input, i) => {
            console.log(`${i + 1}. type: ${input.type}, name: ${input.name}, placeholder: ${input.placeholder}, id: ${input.id}`);
        });
        console.log(chalk.cyan('\n🔒 Champs mot de passe trouvés:'));
        formInfo.passwordInputs.forEach((input, i) => {
            console.log(`${i + 1}. type: ${input.type}, name: ${input.name}, placeholder: ${input.placeholder}, id: ${input.id}`);
        });
        console.log(chalk.cyan('\n🔘 Boutons trouvés:'));
        formInfo.buttons.forEach((btn, i) => {
            console.log(`${i + 1}. "${btn.text}" (type: ${btn.type}, id: ${btn.id})`);
        });
        // 5. Tester la détection des éléments
        console.log(chalk.blue('\n🔍 5. Test de détection des éléments'));
        const loginElements = await loginHandler.findLoginElements();
        console.log(chalk.cyan('Éléments détectés:'));
        console.log(`- Champ nom d'utilisateur: ${loginElements.usernameField || 'Non trouvé'}`);
        console.log(`- Champ mot de passe: ${loginElements.passwordField || 'Non trouvé'}`);
        console.log(`- Bouton de connexion: ${loginElements.loginButton || 'Non trouvé'}`);
        // 6. Prendre une capture d'écran pour debug
        console.log(chalk.blue('\n📸 6. Capture d\'écran pour debug'));
        await automation.takeScreenshot('login-page-debug.png');
        console.log(chalk.green('✅ Capture d\'écran sauvegardée: login-page-debug.png'));
        console.log(chalk.green('\n✅ Test de connexion terminé !'));
        console.log(chalk.yellow('\n⏸️  Appuyez sur Entrée pour fermer le navigateur...'));
        // Attendre que l'utilisateur appuie sur Entrée
        await new Promise(resolve => {
            process.stdin.once('data', () => resolve(undefined));
        });
    }
    catch (error) {
        console.error(chalk.red('❌ Erreur lors du test de connexion:'), error);
    }
    finally {
        await automation.close();
    }
}
testConnection().catch(console.error);
//# sourceMappingURL=test-connection.js.map