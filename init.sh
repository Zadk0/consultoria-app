#!/bin/bash

echo "🚀 Inicializando proyecto Consultoría App..."
echo ""

# Colores
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Verificar Node.js
echo -e "${BLUE}Verificando Node.js...${NC}"
if command -v node &> /dev/null
then
    echo -e "${GREEN}✓ Node.js instalado: $(node --version)${NC}"
else
    echo -e "${YELLOW}⚠ Node.js no está instalado. Por favor instálalo desde https://nodejs.org${NC}"
    exit 1
fi

# Instalar dependencias
echo ""
echo -e "${BLUE}Instalando dependencias...${NC}"
npm install

# Crear archivo .env si no existe
if [ ! -f .env ]; then
    echo ""
    echo -e "${BLUE}Creando archivo .env...${NC}"
    cp .env.example .env
    echo -e "${YELLOW}⚠ Por favor edita el archivo .env con tus credenciales${NC}"
fi

# Inicializar Git
if [ ! -d .git ]; then
    echo ""
    echo -e "${BLUE}Inicializando Git...${NC}"
    git init
    git add .
    git commit -m "Initial commit: Aplicación de consultoría completa"
    echo -e "${GREEN}✓ Git inicializado${NC}"
else
    echo -e "${YELLOW}⚠ Git ya está inicializado${NC}"
fi

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}✓ ¡Proyecto inicializado correctamente!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${BLUE}Próximos pasos:${NC}"
echo "1. Edita el archivo .env con tus credenciales"
echo "2. Ejecuta: npm start"
echo "3. Abre: http://localhost:3000"
echo ""
echo -e "${BLUE}Para subir a GitHub:${NC}"
echo "1. Crea un repositorio en GitHub"
echo "2. Ejecuta: git remote add origin URL-DE-TU-REPO"
echo "3. Ejecuta: git branch -M main"
echo "4. Ejecuta: git push -u origin main"
echo ""
echo -e "${YELLOW}Consulta GUIA_GIT.md para más información${NC}"
