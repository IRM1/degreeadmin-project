#!/bin/bash

# Export current local database to initialize Docker database
echo "Exporting local DegreeAdmin database..."

# Using your actual database name
pg_dump -h localhost -U postgres -d degreeadmin1 --clean --if-exists > database/init/01-restore-local-data.sql

echo "Database exported to database/init/01-restore-local-data.sql"
echo "This file will be used to initialize the Docker PostgreSQL container"