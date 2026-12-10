# Segurança selecionada

- [x] Ativar proteção contra senhas vazadas.
- [x] Restringir as 15 leituras selecionadas a contas aprovadas, preservando contas atuais.
- [x] Verificar as permissões com quatro testes e atualizar os alertas selecionados.
- [x] Confirmar que nenhuma conta foi desativada e que os sites continuam ativos (resposta 200).
# TV operacional
- [x] Criar telas de manutenção e equipamentos parados com uma única consulta real.
- [x] Adicionar /tv com rodízio de 10 segundos, preservando OpsCenter e /.
- [x] Verificar compilação, abertura e ciclo completo de 30 segundos; cinco testes aprovados.
- [x] Rodízio de 3 telas na rota "/" (mesmo componente de /tv), com /tv preservado e o dashboard de produção em /producao.
- [x] Tela 1 do rodízio é o dashboard claro "DASHBOARD OPERACIONAL · MINA" (DashboardProducaoUM), não o escuro SSRS.
- [ ] Validar as telas com dados reais: API da rede da mina inacessível neste ambiente; host confirmado, caminho /api/gestao provisório.
