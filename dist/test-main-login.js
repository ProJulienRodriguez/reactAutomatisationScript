import { DemonscanAutomation } from './automation/browser.js';
import { LoginHandler } from './automation/login-handler.js';
import { EnvConfig } from './config/env-config.js';
import chalk from 'chalk';
import { config } from 'dotenv';
// Charger les variables d'environnement
config();
async function testMainLogin() {
    console.log(chalk.blue('🔐 Test de connexion avec le script principal...'));
    // Vérifier la configuration
    const envConfig = EnvConfig.getInstance();
    if (!envConfig.validateConfig()) {
        console.error(chalk.red('❌ Configuration invalide. Vérifiez votre fichier .env'));
        return;
    }
    console.log(chalk.green('✅ Configuration validée'));
    let automation = null;
    try {
        automation = new DemonscanAutomation({
            headless: false,
            delay: 1000
        });
        await automation.initialize();
        console.log(chalk.green('✅ Navigateur initialisé'));
        const loginHandler = new LoginHandler(automation);
        // Vérifier la connexion
        console.log(chalk.blue('🔐 Vérification de la connexion...'));
        const isLoggedIn = await loginHandler.checkLoginStatus();
        console.log(chalk.cyan(`📊 Statut de connexion: ${isLoggedIn ? 'Connecté' : 'Non connecté'}`));
        if (!isLoggedIn) {
            console.log(chalk.yellow('🔑 Connexion nécessaire...'));
            const loginSuccess = await loginHandler.navigateToLoginPage();
            console.log(chalk.cyan(`📊 Navigation vers login: ${loginSuccess ? 'Succès' : 'Échec'}`));
            if (loginSuccess) {
                const loginResult = await loginHandler.performLogin();
                console.log(chalk.cyan(`📊 Résultat de connexion: ${loginResult ? 'Succès' : 'Échec'}`));
                if (!loginResult) {
                    console.error(chalk.red('❌ Échec de la connexion'));
                }
                else {
                    console.log(chalk.green('✅ Connexion réussie !'));
                }
            }
            else {
                console.error(chalk.red('❌ Impossible d\'accéder à la page de connexion'));
            }
        }
        else {
            console.log(chalk.green('✅ Déjà connecté !'));
        }
        // Vérifier la connexion finale
        console.log(chalk.blue('🔍 Vérification finale de la connexion...'));
        const finalStatus = await loginHandler.checkLoginStatus();
        console.log(chalk.cyan(`📊 Statut final: ${finalStatus ? 'Connecté' : 'Non connecté'}`));
        if (finalStatus) {
            console.log(chalk.green('🎉 Connexion confirmée !'));
        }
        else {
            console.log(chalk.red('❌ Connexion échouée'));
        }
    }
    catch (error) {
        console.error(chalk.red('❌ Erreur:'), error);
    }
    finally {
        // Ne pas fermer le navigateur
        console.log(chalk.blue('🔍 Navigateur laissé ouvert pour inspection...'));
        console.log(chalk.yellow('Appuyez sur Ctrl+C pour fermer le script et le navigateur'));
        // Attendre indéfiniment
        await new Promise(() => { });
    }
}
testMainLogin().catch(console.error);
