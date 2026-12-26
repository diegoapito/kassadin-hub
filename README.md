# Kassadin Hub — DeepLOL BR GM+

Aplicação full-stack dedicada ao campeão **Kassadin** no servidor brasileiro (**BR1**), utilizando dados reais do **DeepLOL** filtrados estritamente para jogadores **Grão-Mestre (Grandmaster)** e **Desafiante (Challenger)**.

## Recursos

- **Início**: Painel geral com patch ativo, win rate GM+ BR, jogadores ativos e build principal.
- **Matchups**: Guia por campeão do Mid com dados específicos das partidas Solo/Duo GM+ BR (exibindo aviso explícito de amostra insuficiente quando não há partidas registradas).
- **Builds GM+**: Builds reais organizadas por frequência, taxa de vitória, patch ou jogador individual (iniciais, botas, ordem de compra, situacionais, runas completas e feitiços).
- **Leitura do Draft**: Analisador de composição inimiga (5 campeões) cruzando atributos reais do Data Dragon com builds reais do DeepLOL GM+ BR.
- **Jogadores**: Perfis individuais dos jogadores GM+ BR de Kassadin, builds e partidas recentes.
- **Relatório**: Melhores e piores matchups, histórico entre patches e logs de sincronização automática.

## Como rodar localmente

```bash
npm install
npm run build
npm start
```

Acesse `http://localhost:3001`.
