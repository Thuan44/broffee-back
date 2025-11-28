import { Injectable } from '@nestjs/common';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

@Injectable()
export class TemplateService {
  private getTemplatesPath(): string {
    // En développement, __dirname pointe vers src/common/services
    // En production, __dirname pointe vers dist/common/services
    const basePath = __dirname.includes('dist')
      ? join(__dirname, '..', '..', 'auth', 'templates')
      : join(__dirname, '..', '..', 'auth', 'templates');
    
    // Vérifier si le chemin existe, sinon essayer depuis process.cwd()
    if (existsSync(basePath)) {
      return basePath;
    }
    
    // Fallback: utiliser process.cwd() pour trouver depuis la racine du projet
    return join(process.cwd(), 'src', 'auth', 'templates');
  }

  renderPasswordResetTemplate(resetLink: string): string {
    const templatesPath = this.getTemplatesPath();
    const templatePath = join(templatesPath, 'password-reset.template.html');
    
    if (!existsSync(templatePath)) {
      throw new Error(`Template not found at: ${templatePath}`);
    }
    
    let template = readFileSync(templatePath, 'utf-8');
    template = template.replace(/\{\{resetLink\}\}/g, resetLink);
    
    return template;
  }
}

