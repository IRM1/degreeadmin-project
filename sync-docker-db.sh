#!/bin/bash
echo "Syncing local database to Docker..."
pg_dump -U postgres -h localhost -p 5432 degreeadmin > temp_sync.sql
docker-compose exec -T db psql -U postgres -d degreeadmin < temp_sync.sql
rm temp_sync.sql
echo "Docker database updated!"
