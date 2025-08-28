# Comandos Úteis - PatrimônioUEG em Produção

## 🔍 Monitoramento
```bash
# Status da aplicação
pm2 status patrimonioueg

# Logs em tempo real
pm2 logs patrimonioueg --lines 100

# Métricas de performance
pm2 monit

# Status do PostgreSQL
sudo systemctl status postgresql
```

## 🔄 Manutenção
```bash
# Reiniciar aplicação
pm2 restart patrimonioueg

# Parar aplicação
pm2 stop patrimonioueg

# Atualização manual (se pipeline falhar)
cd ~/patrimonioueg
git pull origin main
npm ci
npm run build
npm run migration:run
pm2 restart patrimonioueg
```

## 🗄️ Banco de Dados
```bash
# Conectar ao banco
psql -h localhost -U patrimonio -d patrimonio

# Backup do banco
pg_dump -h localhost -U patrimonio patrimonio > backup_$(date +%Y%m%d_%H%M%S).sql

# Restaurar backup
psql -h localhost -U patrimonio -d patrimonio < backup_file.sql
```

## 📁 Logs e Arquivos
```bash
# Ver logs da aplicação
tail -f ~/patrimonioueg/logs/combined.log

# Verificar uploads
ls -la /var/lib/patrimonio-uploads/

# Limpar logs antigos
pm2 flush patrimonioueg
```

## 🚨 Troubleshooting
```bash
# Se aplicação não iniciar
cd ~/patrimonioueg
npm run build  # Verificar erros de build
node dist/index.js  # Testar manual

# Se banco não conectar
sudo -u postgres psql -c "\l"  # Listar databases
sudo systemctl restart postgresql

# Se uploads não funcionarem
sudo chown -R usuario:usuario /var/lib/patrimonio-uploads
chmod -R 755 /var/lib/patrimonio-uploads
```
