import { config } from 'dotenv';
import chalk from 'chalk';

// Charger les variables d'environnement
config();

export interface DemonscanConfig {
  defaultDelay: number;
  defaultRepetitions: number;
  cookies: {
    demontemp: string;
    subdemon: string;
    useruid: string;
    demon: string;
  };
}

export class EnvConfig {
  private static instance: EnvConfig;
  private config: DemonscanConfig;

  private constructor() {
    this.config = this.loadConfig();
  }

  public static getInstance(): EnvConfig {
    if (!EnvConfig.instance) {
      EnvConfig.instance = new EnvConfig();
    }
    return EnvConfig.instance;
  }

  private loadConfig(): DemonscanConfig {
    const defaultDelay = parseInt(process.env.DEFAULT_DELAY || '2000');
    const defaultRepetitions = parseInt(process.env.DEFAULT_REPETITIONS || '50');
    
    const cookies = {
      demontemp: process.env.DEMONSCAN_COOKIE_DEMONTEMP || '',
      subdemon: process.env.DEMONSCAN_COOKIE_SUBDEMON || '',
      useruid: process.env.DEMONSCAN_COOKIE_USERUID || '',
      demon: process.env.DEMONSCAN_COOKIE_DEMON || ''
    };

    // Vérifier que les cookies sont fournis
    if (!cookies.demontemp || !cookies.subdemon || !cookies.useruid || !cookies.demon) {
      console.error(chalk.red('❌ Erreur de configuration :'));
      console.error(chalk.yellow('Les cookies de connexion doivent être définis dans le fichier .env'));
      console.error(chalk.blue('\n📝 Pour configurer :'));
      console.error(chalk.cyan('1. Copiez env.example vers .env'));
      console.error(chalk.cyan('2. Modifiez .env avec vos cookies'));
      console.error(chalk.cyan('3. Relancez le script'));
      process.exit(1);
    }

    return {
      defaultDelay,
      defaultRepetitions,
      cookies
    };
  }

  public getConfig(): DemonscanConfig {
    return this.config;
  }

  public getDefaultDelay(): number {
    return this.config.defaultDelay;
  }

  public getDefaultRepetitions(): number {
    return this.config.defaultRepetitions;
  }

  public getCookies() {
    return this.config.cookies;
  }

  public validateConfig(): boolean {
    try {
      const config = this.getConfig();
      
      // Vérifier que les cookies sont présents
      if (!config.cookies.demontemp || !config.cookies.subdemon || 
          !config.cookies.useruid || !config.cookies.demon) {
        console.error(chalk.red('❌ Tous les cookies de connexion doivent être définis'));
        return false;
      }

      // Vérifier que les délais sont valides
      if (config.defaultDelay < 1000 || config.defaultDelay > 10000) {
        console.error(chalk.red('❌ Le délai par défaut doit être entre 1000 et 10000 ms'));
        return false;
      }

      // Vérifier que le nombre de répétitions est valide
      if (config.defaultRepetitions < 1 || config.defaultRepetitions > 1000) {
        console.error(chalk.red('❌ Le nombre de répétitions par défaut doit être entre 1 et 1000'));
        return false;
      }

      console.log(chalk.green('✅ Configuration validée avec succès'));
      return true;
      
    } catch (error) {
      console.error(chalk.red('❌ Erreur lors de la validation de la configuration:'), error);
      return false;
    }
  }

  public displayConfig(): void {
    const config = this.getConfig();
    
    console.log(chalk.blue('📋 Configuration actuelle :'));
    console.log(chalk.cyan(`🍪 Demontemp: ${config.cookies.demontemp ? '✅ Configuré' : '❌ Manquant'}`));
    console.log(chalk.cyan(`🍪 Subdemon: ${config.cookies.subdemon ? '✅ Configuré' : '❌ Manquant'}`));
    console.log(chalk.cyan(`🍪 Useruid: ${config.cookies.useruid ? '✅ Configuré' : '❌ Manquant'}`));
    console.log(chalk.cyan(`🍪 Demon: ${config.cookies.demon ? '✅ Configuré' : '❌ Manquant'}`));
    console.log(chalk.cyan(`⏱️  Délai par défaut: ${config.defaultDelay}ms`));
    console.log(chalk.cyan(`🔄 Répétitions par défaut: ${config.defaultRepetitions}`));
  }
}
