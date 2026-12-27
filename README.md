# Poesias do Rouxinol do Nordeste

Site literário para publicar poemas autorais de Luiz Costa de Farias.

## O que já está nesta primeira versão
- Página inicial responsiva com identidade visual literária.
- Seções de poemas e apresentação do autor.
- Janelas de acesso e de publicação (estrutura visual).
- Estrutura inicial da tabela `poems` e políticas de leitura pública no Supabase.

## Importante
Esta é a primeira etapa do projeto: a interface está pronta como protótipo, mas login, publicação, edição e exclusão ainda não estão ativos. Não publique o site como pronto para uso antes de concluir a configuração do Supabase e revisar as políticas de segurança.

## Próximas etapas
1. Criar um projeto no Supabase.
2. Configurar autenticação administrativa e recuperação de senha.
3. Executar `supabase/schema.sql` no SQL Editor.
4. Conectar o frontend ao projeto usando somente a URL e a chave `anon`/publishable.
5. Implementar a autenticação por nome de usuário com função segura no servidor, sem expor credenciais privadas no navegador.
6. Implementar edição e exclusão, testar permissões e publicar no GitHub Pages.

## Segurança
- Nunca coloque `service_role`, senhas ou segredos no código do navegador.
- Use uma conta administrativa única e mantenha o cadastro público desativado.
- As políticas RLS devem restringir alterações à conta administrativa específica antes da publicação.
