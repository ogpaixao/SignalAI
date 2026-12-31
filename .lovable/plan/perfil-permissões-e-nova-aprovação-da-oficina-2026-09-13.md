# Perfil, permissões e nova aprovação da oficina

## O que será construído

- Substituir a marca no canto superior esquerdo por um único perfil circular, com iniciais ou foto, nome, cargo/setor e concessionária. O perfil abrirá um menu para trocar de usuário e acessar uma página própria de perfil.
- Criar a página de perfil com foto editável no protótipo, dados profissionais, unidade, especialidade, contato, permissões e preferências de avisos.
- Manter o painel inteiro em uma linguagem visual inspirada nos aplicativos Apple: superfícies limpas, navegação discreta, hierarquia clara e controles compactos.

## Timeline e regras por função

- **Gerente:** único perfil autorizado a aprovar orçamento, problemas adicionais e todas as etapas técnicas.
- **Mecânico:** registra o diagnóstico, descreve o serviço, anexa fotos/vídeos e solicita análise da IA; não vê nem envia mensagens ao cliente.
- **Pós-venda:** acompanha a timeline e pode enviar mensagens/e-mails, incluindo orçamento e problema adicional; não aprova etapas técnicas.
- Exigir evidência visual e descrição antes da pré-verificação de serviço. A IA avaliará se o texto é coerente com a foto e apontará divergências ou itens faltantes antes da aprovação do gerente.
- Adicionar ditado por voz no campo de descrição. A gravação será transcrita por IA e continuará editável pelo mecânico antes da análise.
- Adicionar “Novo problema” entre etapas: cria uma etapa extraordinária com descrição, evidências e alteração estimada de valor, seguindo pré-verificação, aprovação exclusiva do gerente e comunicação por gerente ou pós-venda.
- Permitir remover mídia somente antes da aprovação; após aprovação, os registros ficam bloqueados.

## Apoio da montadora

- Vincular o material visual ao código do scanner analisado, apresentando referências OEM relevantes no resultado.
- Manter os exemplos atuais como demonstração e indicar claramente a origem técnica; em produção, a precisão dependerá do acesso autorizado ao acervo da montadora.

## Ajustes técnicos e validação

- Corrigir a diferença de horário/data que está causando instabilidade visual na agenda ao abrir a página.
- Criar a rota de perfil e atualizar os metadados próprios da página.
- Implementar a transcrição no servidor sem expor credenciais, com mensagem clara para falhas de gravação, créditos ou indisponibilidade.
- Validar no navegador os três perfis, aprovações, envio de mensagens, criação de problema, anexos, ditado, navegação do perfil e agenda em telas desktop e móvel.

## Observações do protótipo

- As permissões serão aplicadas na interface e no fluxo demonstrativo. Para uso real com contas individuais, histórico persistente e segurança por usuário, será necessário ativar o Lovable Cloud posteriormente.
- Fotos de perfil, concessionária e dados profissionais usarão exemplos editáveis até serem fornecidos os dados oficiais.
