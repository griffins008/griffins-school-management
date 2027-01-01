using './main.bicep'

param environmentName = readEnvironmentVariable('AZURE_ENV_NAME')
param postgresPassword = readEnvironmentVariable('AZURE_POSTGRES_PASSWORD')
param authSecret = readEnvironmentVariable('AZURE_AUTH_SECRET')
