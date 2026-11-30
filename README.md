# NUMORA

**Infraestrutura inteligente para SMS e OTP.**

MVP de uma plataforma SaaS para organizar operações de SMS, autenticação por código (OTP), chaves de API e relatórios.

## Identidade visual

- Grafite profundo: \`#0D1117\`
- Carvão: \`#161B22\`
- Teal: \`#14B8A6\`
- Menta: \`#5EEAD4\`
- Branco suave: \`#F8FAFC\`
- Tipografia: Montserrat (destaques) e Inter (interface)

## Funcionalidades atuais

- Painel inicial com indicadores locais e atividade recente.
- Composição de mensagens SMS em modo demonstração.
- Geração e validação local de OTP de 6 dígitos com validade de 5 minutos.
- Criação, visualização, cópia e remoção de chaves de demonstração.
- Relatórios locais e exportação de registros SMS em CSV.
- Configurações do espaço de trabalho.
- Layout responsivo para desktop, tablet e celular.

## Executar localmente

\`\`\`bash
npm install
npm run dev
\`\`\`

## Build

\`\`\`bash
npm run build
npm run preview
\`\`\`

## Importante: integrações reais ainda não configuradas

O projeto está em modo de demonstração. Os registros são guardados no \`localStorage\` do navegador. Nenhum SMS é enviado, nenhum OTP é entregue por operadora e as chaves \`num_demo_\` não autenticam chamadas.

Para produção, a próxima etapa é implementar um backend com autenticação, banco de dados, controle de acesso, logs e integração com um provedor de SMS/OTP. Segredos e credenciais devem ficar exclusivamente no servidor, nunca no frontend.
