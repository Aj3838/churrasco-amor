# Churras no Ponto
## Firebase
1. Crie um projeto no console do Firebase e um app Web. Ative Authentication (e-mail/senha), Firestore e Storage (o Storage pode exigir o plano Blaze).
2. Copie `.env.example` para `.env` e preencha com os dados do app Web.
3. `npm i -g firebase-tools && firebase login && firebase use --add`
4. `firebase deploy --only firestore:rules,storage` (aceite a permissão entre Storage e Firestore, se solicitada).
## Primeiro administrador
1. Em Authentication > Users, adicione o usuário e copie o UID.
2. No Firestore, crie a coleção `admins` com um documento cujo ID seja o UID (campo `ativo: true`).
3. Em Authentication > Settings, desative a criação de contas pelos usuários.
## Rodar e publicar
- Local: `npm install && npm run dev`. Painel em `/admin/login`.
- Primeiro acesso: clique em "Carregar cardápio inicial". Não duplica cadastros.
- Preços começam pendentes (vieram da Rappi). O site mostra "Consulte o preço" até você marcar "Preço confirmado" em cada produto.
- Publicar: `npm run build && firebase deploy`
## Antes de divulgar
Teste login, cadastro, edição, exclusão, upload e o site no celular.
