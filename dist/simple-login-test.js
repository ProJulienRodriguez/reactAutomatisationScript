import { DemonscanAutomation } from './automation/browser.js';
import chalk from 'chalk';
async function simpleLoginTest() {
    console.log(chalk.blue('🔍 Test simple de connexion'));
    const automation = new DemonscanAutomation({
        headless: false,
        delay: 2000
    });
    try {
        await automation.initialize();
        console.log(chalk.green('✅ Navigateur initialisé'));
        // Aller directement sur la page de connexion
        console.log(chalk.blue('🔗 Navigation vers la page de connexion...'));
        await automation.navigateTo('https://demonicscans.org/signin.php');
        await new Promise(resolve => setTimeout(resolve, 3000));
        const pageTitle = await automation.getPageTitle();
        console.log(chalk.cyan(`Titre de la page: ${pageTitle}`));
        // Analyser rapidement le formulaire
        const formAnalysis = await automation.getPage()?.evaluate(() => {
            const emailInputs = Array.from(document.querySelectorAll('input')).filter(input => {
                const type = input.getAttribute('type')?.toLowerCase() || '';
                const name = input.getAttribute('name')?.toLowerCase() || '';
                const placeholder = input.getAttribute('placeholder')?.toLowerCase() || '';
                return type === 'email' || type === 'text' ||
                    name.includes('email') || name.includes('username') ||
                    placeholder.includes('email') || placeholder.includes('username');
            });
            const passwordInputs = Array.from(document.querySelectorAll('input[type="password"]'));
            const submitButtons = Array.from(document.querySelectorAll('button, input[type="submit"]'));
            return {
                hasEmailField: emailInputs.length > 0,
                hasPasswordField: passwordInputs.length > 0,
                hasSubmitButton: submitButtons.length > 0,
                emailFieldInfo: emailInputs.length > 0 ? {
                    type: emailInputs[0].getAttribute('type'),
                    name: emailInputs[0].getAttribute('name'),
                    placeholder: emailInputs[0].getAttribute('placeholder')
                } : null,
                passwordFieldInfo: passwordInputs.length > 0 ? {
                    name: passwordInputs[0].getAttribute('name'),
                    placeholder: passwordInputs[0].getAttribute('placeholder')
                } : null,
                submitButtonInfo: submitButtons.length > 0 ? {
                    text: submitButtons[0].textContent?.trim(),
                    type: submitButtons[0].getAttribute('type')
                } : null
            };
        });
        console.log(chalk.cyan('\n📝 Analyse du formulaire:'));
        console.log(`- Champ email trouvé: ${formAnalysis.hasEmailField ? '✅' : '❌'}`);
        console.log(`- Champ mot de passe trouvé: ${formAnalysis.hasPasswordField ? '✅' : '❌'}`);
        console.log(`- Bouton de soumission trouvé: ${formAnalysis.hasSubmitButton ? '✅' : '❌'}`);
        if (formAnalysis.emailFieldInfo) {
            console.log(chalk.cyan(`📧 Champ email: type="${formAnalysis.emailFieldInfo.type}", name="${formAnalysis.emailFieldInfo.name}", placeholder="${formAnalysis.emailFieldInfo.placeholder}"`));
        }
        if (formAnalysis.passwordFieldInfo) {
            console.log(chalk.cyan(`🔒 Champ mot de passe: name="${formAnalysis.passwordFieldInfo.name}", placeholder="${formAnalysis.passwordFieldInfo.placeholder}"`));
        }
        if (formAnalysis.submitButtonInfo) {
            console.log(chalk.cyan(`🔘 Bouton: "${formAnalysis.submitButtonInfo.text}" (type="${formAnalysis.submitButtonInfo.type}")`));
        }
        // Test de remplissage manuel
        if (formAnalysis.hasEmailField && formAnalysis.hasPasswordField) {
            console.log(chalk.blue('\n🧪 Test de remplissage manuel...'));
            // Utiliser des identifiants de test pour le moment
            const email = 'test@example.com';
            const password = 'testpassword';
            console.log(chalk.cyan(`Utilisation des identifiants de test: ${email}`));
            if (email && password) {
                console.log(chalk.blue('📝 Remplissage des champs...'));
                // Remplir le champ email
                const emailSelector = formAnalysis.emailFieldInfo?.name ? `input[name="${formAnalysis.emailFieldInfo.name}"]` : 'input[type="email"], input[type="text"]';
                await automation.getPage()?.click(emailSelector);
                await automation.getPage()?.type(emailSelector, email);
                // Remplir le champ mot de passe
                const passwordSelector = formAnalysis.passwordFieldInfo?.name ? `input[name="${formAnalysis.passwordFieldInfo.name}"]` : 'input[type="password"]';
                await automation.getPage()?.click(passwordSelector);
                await automation.getPage()?.type(passwordSelector, password);
                console.log(chalk.blue('🚀 Soumission du formulaire...'));
                // Soumettre le formulaire
                if (formAnalysis.submitButtonInfo) {
                    const submitSelector = formAnalysis.submitButtonInfo.type === 'submit' ? 'input[type="submit"]' : 'button';
                    await automation.getPage()?.click(submitSelector);
                }
                else {
                    await automation.getPage()?.keyboard.press('Enter');
                }
                // Attendre la réponse
                await new Promise(resolve => setTimeout(resolve, 5000));
                // Vérifier si la connexion a réussi
                const newPageTitle = await automation.getPageTitle();
                const currentUrl = await automation.getPage()?.url();
                console.log(chalk.cyan(`\n📊 Résultat:`));
                console.log(`- Nouveau titre: ${newPageTitle}`);
                console.log(`- URL actuelle: ${currentUrl}`);
                if (currentUrl?.includes('signin.php')) {
                    console.log(chalk.red('❌ Connexion échouée - toujours sur la page de connexion'));
                }
                else {
                    console.log(chalk.green('✅ Connexion réussie - redirection détectée'));
                }
            }
        }
        else {
            console.log(chalk.red('❌ Formulaire de connexion incomplet'));
        }
        console.log(chalk.green('\n✅ Test terminé !'));
        console.log(chalk.yellow('\n⏸️  Appuyez sur Entrée pour fermer le navigateur...'));
        await new Promise(resolve => {
            process.stdin.once('data', () => resolve(undefined));
        });
    }
    catch (error) {
        console.error(chalk.red('❌ Erreur lors du test:'), error);
    }
    finally {
        await automation.close();
    }
}
simpleLoginTest().catch(console.error);
//# sourceMappingURL=simple-login-test.js.map